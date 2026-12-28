async function school(request, bucket, me, profile, headers) {
  const json = (value, status = 200) =>
    Response.json(value, { headers, status });
  const fail = (message) => json({ message }, 400);
  const get = async (key) => (await bucket.get(key))?.json();
  const put = (key, data, options) =>
    bucket.put(key, JSON.stringify(data), options);
  async function list(prefix) {
    let cursor,
      values = [];
    do {
      const page = await bucket.list({ prefix, cursor });
      for (const entry of page.objects) {
        const value = await get(entry.key);
        if (value) values.push(value);
      }
      cursor = page.truncated ? page.cursor : null;
    } while (cursor);
    return values;
  }
  const role = profile.role || "Student",
    student = role === "Student",
    teacher = role === "Teacher";
  const input =
    request.method === "GET" ? {} : await request.json().catch(() => null);
  if (
    !input ||
    (request.method !== "GET" &&
      (request.method !== "POST" ||
        request.headers.get("origin") !== new URL(request.url).origin ||
        request.headers.get("content-type") !== "application/json"))
  )
    return fail("Invalid request.");
  const action = input.action;
  if (action === "room") {
    if (!student) return fail("Student access only.");
    const grade = Number(profile.grade), board = profile.board;
    const {op,round,choice}=input;
    const code=op==="create"?crypto.randomUUID().replaceAll("-","").slice(0,10).toUpperCase():input.code;
    if(typeof code!=="string"||!/^[A-F0-9]{10}$/.test(code))return fail("Check your room code.");
    const key="duels/"+code;
    for(let retry=0;retry<5;retry++){
      const obj=await bucket.get(key);
      let room=await obj?.json(), dirty=false;
      if(op==="create"){
        if(room)return fail("Create a new code.");
        room={grade,board,players:[me],answers:[[],[]],seed:crypto.getRandomValues(new Uint32Array(1))[0]%100000,ends:Date.now()+1800000,uid:crypto.randomUUID()};
        dirty=true;
      }
      if(!room||room.ends<=Date.now()||room.grade!==grade||room.board!==board)return fail("Room unavailable. Check the class, board and code.");
      if(op==="join"&&!room.players.includes(me)&&room.players.length===1){
        room.players.push(me);dirty=true;
      }
      const i=room.players.indexOf(me);
      if(i<0)return fail("Room unavailable.");
      const mine=room.answers[i],other=room.answers[1-i];
      const paper=makeQuestions("Mathematics",grade,"Standard",room.seed);
      if(op==="answer"){
        if(room.players.length!==2||round!==mine.length||round>other.length||!Number.isInteger(choice)||!paper[round]?.options.hasOwnProperty(choice))return fail("Round changed. Refresh the room.");
        mine.push(choice);dirty=true;
      }
      if(dirty && !await put(key,room,{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:"*"}}))continue;
      const n=Math.min(mine.length,other.length);
      const score=a=>a.slice(0,n).filter((v,j)=>paper[j].options[v]===paper[j].answer).length;
      const q=paper[n],ready=room.players.length===2;
      const result={code,ends:room.ends,ready,round:n,total:paper.length,score:score(mine),peer:score(other),waiting:mine.length>n};
      if(ready&&q&&mine.length===n)result.question={prompt:q.prompt,options:q.options};
      if(!q){
        result.review=paper.map((q,j)=>({...q,selected:q.options[mine[j]]}));
        result.entry={uid:room.uid,grade,board,label:"Study Room",subject:"Mathematics",score:result.score,total:n,day:new Date(Date.now()+19800000).toISOString().slice(0,10)};
        await put("practice/"+me+"/"+room.uid,result.entry,{onlyIf:{etagDoesNotMatch:"*"}});
      }
      return json(result);
    }
    return fail("Room busy. Try again.");
  }

  if (action === "reviews" && profile.owner)
    return json({ pending: await list("reviews/") });
  if (
    action === "approve" &&
    profile.owner &&
    typeof input.id === "string" &&
    /^[a-zA-Z0-9_-]+$/.test(input.id) &&
    (await get("reviews/" + input.id))
  ) {
    await put("approved/" + input.id, { by: me, at: Date.now() });
    await bucket.delete("reviews/" + input.id);
    return json({ ok: true });
  }
  if (teacher && !(await get("approved/" + me))) {
    if (action === "request" && profile.school && profile.qualification) {
      await put("reviews/" + me, {
        id: me,
        name: profile.nickname,
        school: profile.school,
        email: profile.accountEmail,
        qualification: profile.qualification,
        subjects: profile.teaches,
      });
      return json({ ok: true });
    }
    if (action)
      return fail("Complete your teacher profile and request verification.");
    return json({
      pending: true,
      requested: !!(await get("reviews/" + me)),
      roster: [],
      assignments: [],
    });
  }
  if (student && action === "history") {
    const prefix = "practice/" + me + "/";
    if (input.entry) {
      const { uid, label, subject, grade, board, score, total, day } =
        input.entry;
      if (
        typeof uid !== "string" ||
        !/^[a-f0-9-]{36}$/.test(uid) ||
        ![label, subject, board].every(
          (x) => typeof x === "string" && x.length <= 120,
        ) ||
        ![grade, score, total].every(Number.isInteger) ||
        grade < 1 ||
        grade > 6 ||
        total < 1 ||
        total > 100 ||
        score < 0 ||
        score > total ||
        typeof day !== "string" ||
        !/^20\d\d-\d\d-\d\d$/.test(day)
      )
        return fail("Invalid practice record");
      await put(
        prefix + uid,
        { uid, label, subject, grade, board, score, total, day },
        { onlyIf: { etagDoesNotMatch: "*" } },
      );
      return json({ ok: true });
    }
    return json({ items: await list(prefix) });
  }
  if (action === "external") {
    if (!student) return fail("Student access only");
    const prefix = "external/" + me + "/" + Number(profile.grade) + "/";
    const valid = (id,slot) => {
      const item = studyScope.get(id);
      return item?.grade === Number(profile.grade) && Number.isInteger(slot) && slot >= 0 && slot < item.links;
    };
    if (input.id === undefined)
      return json({records:(await list(prefix)).filter(r => valid(r.id,r.slot) && r.percent !== null)});
    const {id,slot,percent,source} = input;
    if (!valid(id,slot) || (percent !== null && (!Number.isInteger(percent) || percent<0 || percent>100 ||
       !["report","manual"].includes(source)))) return fail("Check course and percentage");
    const record={id,slot,percent,source:percent===null?"manual":source,at:Date.now()};
    await put(prefix + id + "-" + slot,record);
    return json({record});
  }
  if (student && action === "study") {
    const key = "study/" + me + "/";
    const allowed = id => {
      const item = studyScope.get(id);
      return item?.grade === Number(profile.grade) && (!item.board || item.board === profile.board);
    };
    if (input.id === undefined) return json({ entries: (await list(key)).filter(item=>allowed(item.id)) });
    if (
      !Number.isInteger(input.id) ||
      input.id < 0 ||
      !allowed(input.id) ||
      !["read", "bookmark", "complete", "feedback"].includes(input.kind)
    )
      return fail("Check lesson");
    const {kind,id}=input;
    if(kind==="feedback" && (typeof input.correct!=="boolean" || ![2,3,4,5].includes(input.choices)))
      return fail("Invalid feedback");
    for(let attempt=0;attempt<5;attempt++){
      const item=await bucket.get(key+id);
      const next=item?await item.json():{id};
      next.at=Date.now();
      if(kind==="feedback")next.skill=observe(next.skill,input.correct,input.choices);
      else next[kind]=kind==="bookmark"?!!input.on:true;
      if(await put(key+id,next,{onlyIf:item?{etagMatches:item.etag}:{etagDoesNotMatch:"*"}}))
        return json({ok:true,entry:next});
    }
    return fail("Please retry your update.");
  }
  const linkKey = (child, adult) => "links/" + child + "/" + adult;
  const indexKey = (child, adult) => "roster/" + adult + "/" + child;
  if (
    action === "invite" &&
    student &&
    ["Parent", "Teacher"].includes(input.role)
  ) {
    const code = crypto.randomUUID().replaceAll("-", "").slice(0, 16);
    await put("invite/" + code, {
      child: me,
      name: profile.nickname,
      grade: profile.grade,
      role: input.role,
      expires: Date.now() + 900000,
    });
    return json({ code });
  }
  if (action === "join" && !student) {
    const code = String(input.code).trim().toLowerCase();
    if (!/^[a-f0-9]{16}$/.test(code))
      return fail("Enter the 16-character code.");
    const invite = await get("invite/" + code);
    if (
      !invite ||
      invite.expires < Date.now() ||
      invite.role !== role ||
      invite.child === me
    )
      return fail("Check the code, role and expiry time.");
    const claimed = await put(
      "claimed/" + code,
      { me },
      { onlyIf: { etagDoesNotMatch: "*" } },
    );
    if (!claimed && (await get("claimed/" + code))?.me !== me)
      return fail("This code was already used.");
    const link = { ...invite, adult: me, adultName: profile.nickname };
    await put(indexKey(link.child, me), { child: link.child });
    await put(linkKey(link.child, me), link);
    await bucket.delete("invite/" + code);
    return json({ ok: true });
  }
  const links = student
    ? await list("links/" + me + "/")
    : (
        await Promise.all(
          (await list("roster/" + me + "/")).map((row) =>
            get(linkKey(row.child, me)),
          ),
        )
      ).filter((l) => l && l.role === role);
  if (action === "remove") {
    const link = links.find((l) => (student ? l.adult : l.child) === input.id);
    if (!link) return fail("Connection unavailable.");
    await bucket.delete(linkKey(link.child, link.adult));
    await bucket.delete(indexKey(link.child, link.adult));
    return json({ ok: true });
  }
  const groupKey = "groups/" + me + "/";
  if (teacher && action === "group") {
    if (
      !Array.isArray(input.members) ||
      input.members.some((x) => !links.some((l) => l.child === x)) ||
      typeof input.name !== "string" ||
      !input.name.trim() ||
      input.name.length > 60
    )
      return fail("Check group details.");
    const id = crypto.randomUUID();
    await put(groupKey + id, { id, name: input.name, members: input.members });
    return json({ ok: true });
  }
  if (
    teacher &&
    action === "ungroup" &&
    typeof input.id === "string" &&
    /^[a-f0-9-]{36}$/.test(input.id)
  ) {
    await bucket.delete(groupKey + input.id);
    return json({ ok: true });
  }
  if (action === "schedule" && teacher) {
    const { title, subject, start, targets, count, grade } = input;
    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 80 ||
      !subjects.some((s) => s.name === subject) ||
      !Number.isFinite(start) ||
      start < Date.now() - 60000 ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > 50 ||
      ![1, 2, 3, 4, 5, 6].includes(grade) ||
      !Array.isArray(targets) ||
      !targets.length ||
      targets.some((id) => !links.some((l) => l.child === id))
    )
      return fail("Check the start time and select linked students.");
    const id = crypto.randomUUID();
    const duration = input.duration ?? 0,
      marks = input.marks ?? count,
      pass = input.pass ?? 0;
    if (
      !Number.isInteger(duration) ||
      duration < 0 ||
      duration > 180 ||
      !Number.isInteger(marks) ||
      marks < 1 ||
      marks > 1000 ||
      !Number.isInteger(pass) ||
      pass < 0 ||
      pass > marks
    )
      return fail("Check duration and marks.");
    const questions =
      input.paper ??
      makeQuestions(subject, grade, "Standard", Date.now() % 10000, count);
    if (
      !Array.isArray(questions) ||
      questions.length !== count ||
      questions.some(
        (q) =>
          !q ||
          typeof q.prompt !== "string" ||
          !q.prompt.trim() ||
          q.prompt.length > 350 ||
          !Array.isArray(q.options) ||
          q.options.length !== 4 ||
          q.options.some(
            (o) => typeof o !== "string" || !o.trim() || o.length > 160,
          ) ||
          new Set(q.options.map((o) => o.trim().toLowerCase())).size !== 4 ||
          !q.options.includes(q.answer) ||
          typeof q.explanation !== "string" ||
          q.explanation.length > 500,
      ) ||
      new Set(questions.map((q) => q.prompt.trim().toLowerCase())).size !==
        count
    )
      return fail("Check for repeated or empty questions and choices.");
    await put("exams/" + me + "/" + id, {
      id,
      title: title.trim(),
      subject,
      grade,
      start,
      targets: [...new Set(targets)],
      teacher: me,
      duration,
      marks,
      pass,
      author: profile.nickname,
      questions,
    });
    return json({ ok: true });
  }
  const teacherIds = teacher
    ? [me]
    : student
      ? links.filter((l) => l.role === "Teacher").map((l) => l.adult)
      : [];
  const exams = (
    await Promise.all(teacherIds.map((id) => list("exams/" + id + "/")))
  )
    .flat()
    .filter((e) => teacher || e.targets.includes(me));
  const exam = exams.find((e) => e.id === input.id);
  if (action === "cancel" && teacher && exam && Date.now() < exam.start) {
    await bucket.delete("exams/" + me + "/" + exam.id);
    return json({ ok: true });
  }
  if (student && exam && Date.now() >= exam.start) {
    const key = "results/" + me + "/" + exam.id;
    const clock = "clock/" + me + "/" + exam.id;
    if (action === "start" && exam.duration)
      await put(
        clock,
        { end: Date.now() + exam.duration * 60000 },
        { onlyIf: { etagDoesNotMatch: "*" } },
      );
    const end = exam.duration ? (await get(clock))?.end : null;
    if (
      exam.duration &&
      (!end || Date.now() > end + (action === "submit" ? 5000 : 0))
    )
      return fail("The time for this exam has ended.");
    if (action === "start" && !(await get(key)))
      return json({
        end,
        now: Date.now(),
        questions: exam.questions.map(({ prompt, options }) => ({
          prompt,
          options,
        })),
      });
    if (action === "submit") {
      const answers = input.answers;
      if (
        !Array.isArray(answers) ||
        answers.length !== exam.questions.length ||
        exam.questions.some(
          (q, i) =>
            !(exam.duration && answers[i] === null) &&
            !q.options.includes(answers[i]),
        )
      )
        return fail("Answer every question.");
      const score = exam.questions.filter(
        (q, i) => q.answer === answers[i],
      ).length;
      await put(
        key,
        {
          id: exam.id,
          title: exam.title,
          subject: exam.subject,
          teacher: exam.teacher,
          missed: exam.questions
            .filter((q, i) => q.answer !== answers[i])
            .map((q) => q.prompt),
          score,
          marks: exam.marks || answers.length,
          earned:
            Math.round(
              (score * (exam.marks || answers.length) * 100) / answers.length,
            ) / 100,
          pass: exam.pass || 0,
          total: answers.length,
          at: Date.now(),
          answers,
        },
        { onlyIf: { etagDoesNotMatch: "*" } },
      );
      return json({ ok: true });
    }
  }
  if (action) return fail("This action is unavailable. Refresh the page.");
  const roster = student
    ? links
    : await Promise.all(
        links.map(async (l) => ({
          ...l,
          ...(!teacher
            ? {
                practice: await list("practice/" + l.child + "/"),
                activity: await list("study/" + l.child + "/"),
                days: (
                  await bucket.list({ prefix: "firebase/" + l.child + "/" })
                ).objects.map((x) => x.key.split("/").pop()),
                upcoming: (
                  await Promise.all(
                    (await list("links/" + l.child + "/"))
                      .filter((x) => x.role === "Teacher")
                      .map((x) => list("exams/" + x.adult + "/")),
                  )
                )
                  .flat()
                  .filter(
                    (e) => e.targets.includes(l.child) && e.start > Date.now(),
                  )
                  .map(({ title, start, subject }) => ({
                    title,
                    start,
                    subject,
                  })),
              }
            : {}),
          results: (await list("results/" + l.child + "/"))
            .filter((r) => !teacher || r.teacher === me)
            .map(({ answers, ...r }) => r),
        })),
      );
  const assignments = await Promise.all(
    exams.map(async (e) => {
      const { questions, targets, ...summary } = e;
      const result = student ? await get("results/" + me + "/" + e.id) : null;
      return {
        ...summary,
        count: questions.length,
        submitted: teacher
          ? roster.filter(
              (l) =>
                targets.includes(l.child) &&
                l.results.some((r) => r.id === e.id),
            ).length
          : undefined,
        recipients: teacher
          ? links.filter((l) => targets.includes(l.child)).map((l) => l.name)
          : undefined,
        result,
        review: result ? questions : undefined,
      };
    }),
  );
  return json({
    groups: teacher ? await list(groupKey) : [],
    roster,
    assignments: assignments.sort((a, b) => a.start - b.start),
    now: Date.now(),
  });
}
