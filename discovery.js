// Each line follows the contents page for the corresponding book.
// Brackets identify the concept tested in an original retrieval question.
const topics = {
  8: `Sharing a task is [cooperation]. Each child can look after one plant in a garden.
A familiar place used to give directions is a [landmark]. Turn left at the post office.
A careful description of what you see is an [observation]. Record the colour and shape of a leaf.
Plants take up water through their [roots]. Look for the first root of a sprouting bean.
Different foods give different [nutrients]. A meal can combine dal, rice and vegetables.
A regular daily [routine] helps us balance activity and rest. Make time for play and sleep.
A wheel turns around an [axle]. Look at the centre of a toy car wheel.
A [raw material] is used to make a product. A potter shapes clay into a bowl.
People adapt homes to local [conditions]. Sloping roofs help rain run off.
The Moon shines by reflecting [sunlight]. Its visible shape changes through the month.`,
  9: `Our living and nonliving surroundings form our [environment]. Trees are living while rocks are nonliving.
Animals with feathers are [birds]. A sparrow has feathers even before it can fly.
Many birds build a [nest] for their eggs. Twigs and grass can provide support.
The Sun rises roughly in the [east]. On most maps this direction is to the right.
An hour contains sixty [minutes]. Half an hour lasts thirty minutes.
A familiar [landmark] helps us describe a route. A bridge can help a visitor find your street.
A group of nearby homes forms a [neighbourhood]. Compare traffic near a village square and a city market.
Plants need [water] to grow. Compare soil after rain with soil on a dry day.
Water falling from clouds as drops is [rain]. It can refill lakes and ponds.
Frozen water is called [ice]. It melts into liquid when warmed.
We use [oxygen] from air during respiration. Moving air also helps a kite fly.
Food supplies [energy] for activity. Running and climbing both use it.
All the food we regularly eat makes up our [diet]. Record the different grains in a meal.
A utensil with small holes is a [strainer]. It separates tea leaves from liquid.
A place where bones meet is a [joint]. Bend your elbow to see one move.
Our [ears] help us hear. Notice the difference between a bell and a whistle.
Front teeth called [incisors] help us bite. Back teeth help grind food.
A home gives us [shelter]. A roof keeps out rain.
A school [library] gives readers access to books. Return a borrowed book so others can read it.
Helping one another is [cooperation]. Classmates can take turns watering plants.
A public [service] meets a community need. A bus route helps many people travel.
A [farmer] grows crops. Wheat can travel from a farm to a mill.
Changes in height are a sign of [growth]. Compare two height marks from different years.
Cotton cloth comes from plant [fibres]. Threads are made by spinning them.
A change that repeats each year is [seasonal]. Some trees lose leaves in the dry season.
Looking back at what we learned is [revision]. Explain yesterday’s idea to a friend without looking at the book.`,
  11: `The [Sun] is the star at the centre of our solar system. Earth is one of its planets.
Earth's spin on its axis is [rotation]. One turn takes about a day.
Living things interact with their surroundings in an [ecosystem]. Pond plants provide shelter for small animals.
A [food chain] shows how energy passes between living things. Grass feeds a rabbit that may feed a fox.
Trying to understand how someone feels is [empathy]. Listen when a family member is upset.
Applying the same agreed rules to everyone promotes [fairness]. Each player gets a turn.
Finding a solution together starts with [discussion]. Let each person explain the problem first.
A shared resource such as a park is a [public facility]. Look after it so others can use it too.
A map [scale] compares map distance to real distance. One centimetre might represent a kilometre.
India is divided into states and [union territories]. Maharashtra is a state and Chandigarh is a union territory.
Open windows can allow [ventilation]. Moving air carries away indoor smells.
Growing crops is part of [agriculture]. A rice harvest provides grain for many homes.
Removing water to help preserve food is [drying]. Grapes can be dried into raisins.
Moving people or goods between places is [transport]. Goods trains carry large loads.
Information sent to many people uses [mass media]. A radio station can reach a whole region.
Water entering the ground can replenish [groundwater]. A well may draw from this supply.
A cloth made by crossing threads is produced by [weaving]. Paper strips can model the crossing pattern.
Using a jar again is an example of [reuse]. It avoids throwing the container away.
Food rich in [protein] helps build and repair tissue. Pulses are one source.
Feelings such as joy and worry are [emotions]. Naming a feeling helps describe it.
The [heart] pumps blood around the body. Its rhythm changes with activity.
A skill improves through [practice]. Compare your handwriting from the beginning and end of a term.
Some diseases spread through [microbes]. Soap and water help remove them from hands.
A working bulb changes electrical energy into [light] and heat. Observe how a torch lights a dark corner.
Keeping shared places clean requires [sanitation]. Proper waste collection is one example.`,
  44: `The young stage of a butterfly after the egg is the [caterpillar]. It feeds before becoming a pupa.
Bees can transfer pollen between flowers during [pollination]. They visit flowers for food.
A [reservoir] stores water. A dam can hold back river water to create one.
Clear water can still contain invisible [germs]. Appearance alone cannot tell us if water is safe.
Water travels to many homes through [pipes]. Repairing leaks helps prevent waste.
Different regions grow different [crops]. Compare meals made with rice and millet.
Food gives us [nutrients]. Carbohydrates are one source of energy.
Saving leftovers instead of throwing them away reduces food [waste]. Take a small portion first.
Moving air is called [wind]. A fluttering flag shows its direction.
Wool is an animal [fibre]. It can be spun into yarn.
The [lungs] exchange gases with the air. Your chest moves as you breathe.
A change that may signal illness is a [symptom]. Tell a trusted adult if you feel unwell.
Facing north, your right hand points [east]. Your left points west.
A map [key] explains its symbols. A blue line may stand for a river.
A state contains smaller administrative areas called [districts]. Pune is one in Maharashtra.
The side of Earth facing the Sun experiences [daylight]. Earth turns and the lit side changes.
Repeated actions become [habits]. Putting books away after reading is one example.
Comparing photographs from different years shows [change]. A field may become a neighbourhood.
A [timetable] arranges school activities by time. Read the row for today.
Taking care of a task you accepted shows [responsibility]. Return shared equipment after a game.
Local [government] manages community facilities. One task is maintaining roads.
Sending a message is [communication]. A phone call can carry news quickly.
Too much water covering normally dry land is a [flood]. Heavy rainfall can make rivers overflow.
Harmful material entering the environment causes [pollution]. Litter can be carried into a stream.`,
  56: `People who care for one another can share [responsibilities]. Friends can take turns packing up a game.
A [map] shows where places are. Mark a meeting point near the fair entrance.
Shared customs passed down over time are [traditions]. Families may prepare special foods.
A [stem] supports a plant and carries water. Follow it from the soil to a leaf.
A bird can use a tree for [shelter]. Look for a nest among branches.
Sharing and listening help people live in [harmony]. Make a fair plan for sharing a playground.
Turning off an unused tap helps [conserve] water. Count how many taps are left running.
Wheat is a [grain]. Flour made from it can become a roti.
Active play is a form of [exercise]. Skipping and hopping both involve movement.
An object is made from a [material]. A spoon may be metal or wood.
Soft clay changes its [shape] when pressed. A potter turns it into a bowl.
Fruit peels can turn into [compost]. This material can be added to soil.`,
  57: `Water changing from a liquid to vapour is [evaporation]. A wet cloth dries as water enters the air.
A smaller stream joining a larger river is a [tributary]. Follow two blue lines to their meeting point on a map.
Breaking food down so the body can use it is [digestion]. Chewing begins this process.
Making sure everyone can participate is [inclusion]. A ramp makes a school easier to enter.
Many languages and customs show cultural [diversity]. Compare greetings from two states.
A [desert] receives very little precipitation. Some deserts are cold.
A solar panel converts sunlight into [electricity]. A small panel can run a calculator.
Twisting fibres to make yarn is [spinning]. Weaving then turns yarn into fabric.
A pattern that repeats is a [cycle]. Day follows night again and again.
A place that provides what an organism needs is a [habitat]. A pond provides shelter for frogs.`,
  58: `A fair test changes one [variable] at a time. Compare two seedlings with the same soil and water but different light.
A plant or animal's natural home is its [habitat]. A lotus grows in a pond while a cactus can live in a desert.
Different foods supply different [nutrients]. Dal supplies protein while rice supplies mainly carbohydrates.
Like poles of magnets [repel] each other. Two north ends push apart even without touching.
To tell if something moves, compare its position with a [reference point]. A bus passes a fixed lamp post.
A material that lets us see clearly through it is [transparent]. Compare a clear window with a wooden door.
A [thermometer] measures temperature. A reading of 28 °C is four degrees warmer than 24 °C.
Water vapour turning into liquid is [condensation]. Water drops form on the outside of a cold glass.
An insoluble solid can be removed from water by [filtration]. A filter traps sand but dissolved salt passes through.
A seed begins a new plant through [germination]. With air, water and suitable warmth a root emerges.
A [renewable resource] can be replenished by nature on a human timescale. Sunlight is one example.
A planet travels around a star along its [orbit]. Earth takes about one year to go around the Sun.`,
  12: `The layer of gases surrounding Earth is the [atmosphere]. Wind is moving air within this layer.
Organisms release energy from food through [respiration]. Plants as well as animals need energy.
Grouping organisms by shared features is called [classification]. Feathers help us identify birds.
A planned route to a safer meeting point is an [evacuation route]. Find the route marked on a school safety map.
A [liquid] keeps its volume but takes the shape of its container. Pouring water into a bowl changes its outline.
A liquid that dissolves a substance is a [solvent]. Water plays this role when salt dissolves.
A [balanced diet] includes nutrients in suitable amounts. A meal can combine grains, vegetables and pulses.
The [skeleton] supports the body and protects organs. The skull surrounds the brain.
Motion repeated at equal intervals is [periodic motion]. A clock hand regularly returns to its starting point.
A push or pull is a [force]. Kicking a stationary ball changes its speed.
A moving object has [kinetic energy]. A rolling ball can knock down a stack of blocks.
A [lever] turns about a fixed point. A seesaw turns on its central support.
Sound begins with [vibrations]. A plucked string moves back and forth.
An [opaque] object blocks light. Cardboard casts a darker shadow than clear glass.
The ends of a bar magnet are its [poles]. Iron filings gather most strongly near these ends.
A large system of stars, gas and dust is a [galaxy]. Our solar system belongs to the Milky Way.`,
  59: `The [equator] is the line of zero latitude. It divides Earth into northern and southern halves.
A very large continuous landmass is a [continent]. Asia is the largest by area.
A raised area with a fairly flat top is a [plateau]. The Deccan is an example.
A [timeline] places events in time order. A mark for 1900 comes before one for 1950.
The name India is historically linked to the [Indus] river. Bharat is another name for the country.
Covered drains and planned streets are features of [Harappan] cities. Archaeologists use these remains to study daily life.
Knowledge handed down by speaking and listening is an [oral tradition]. A grandparent may teach a local song this way.
Differences in languages, clothing and food illustrate [diversity]. Two communities may celebrate the same harvest differently.
Sharing duties at home is a form of [cooperation]. One person cooks while another sets the table.
A [government] makes and implements public decisions. Local bodies may organise waste collection.
All registered voters of a village form its [Gram Sabha]. They can discuss village development plans.
An urban area is divided into smaller electoral units called [wards]. Residents elect local representatives.
Caring for a sibling without wages is [unpaid work]. It still contributes to a family.
Farming belongs to the [primary sector]. A mill that processes grain belongs to the secondary sector.`,
  22: `The network of meridians and parallels is the [graticule]. It helps locate a position on a globe.
Angles east or west of the prime meridian give [longitude]. The prime meridian is at zero degrees.
A [globe] models the curved surface of Earth. A flat map can show a small area in more detail.
Long-term weather patterns describe [climate]. One rainy afternoon describes weather.
The difference between the highest and lowest temperatures is the [temperature range]. From 20 °C to 32 °C the range is 12 °C.
Ocean water enters the air through [evaporation]. Dissolved salts mostly stay behind.
Rocks formed when molten material cools are [igneous rocks]. Basalt is an example.
Materials found in nature that people use are [natural resources]. Soil helps us grow food.
Moving air provides [wind energy]. Turbines turn this movement into electricity.
The work someone does to earn a living is an [occupation]. A potter shapes clay into useful objects.`,
  14: `Mountain passes allowed people to cross natural [barriers]. Routes through the mountains connected communities.
Writing carved on a hard surface is an [inscription]. A stone record can tell us about an old ruler.
Planned drainage was a feature of [Harappan] cities. Drains reveal how people managed wastewater.
The [Vedas] are ancient collections preserved through recitation. Oral transmission helped preserve hymns.
Avoiding harm to living beings is called [ahimsa]. Nonviolence is an important principle of Jainism.
Large early states of ancient India were called [Mahajanapadas]. Magadha was one such state.
The emperor [Ashoka] communicated messages through edicts. Some were carved into pillars.
The [Satavahanas] ruled parts of the Deccan after the Mauryan period. Their coins provide historical evidence.
The Cholas, Cheras and [Pandyas] were ancient southern kingdoms. Sea trade connected coastal towns.
The study of stars and planets is [astronomy]. Ancient Indian scholars studied planetary motion.
The exchange of goods across regions is [trade]. Ports helped merchants carry spices across seas.
Shared [rules] help people live together. Waiting in a queue gives everyone a turn.
Recognising different ways of life shows [respect]. We can learn greetings in another language.
An elected village council is a [Gram Panchayat]. It helps manage local facilities.
A large city may have a [municipal corporation]. It can manage street lighting and sanitation.
A state is divided into [districts] for administration. Pune is one district in Maharashtra.`,
  45: `We study the past through [evidence]. An old coin can reveal the name of a ruler.
A [decade] is ten years. Three decades make thirty years.
Preserved traces of ancient life are [fossils]. A footprint in rock may tell us how an animal moved.
Changes in populations over generations are called [evolution]. Helpful inherited traits can become more common.
Walking upright on two legs is called [bipedalism]. It frees the hands for carrying things.
A sharp stone [flake] could serve as a cutting tool. Striking a stone can detach a thin piece.
Permanent clusters of homes became [settlements]. Nearby water supported daily needs.
Cultivating crops is part of [agriculture]. Farmers stored grain between harvests.
Extra food beyond immediate needs is a [surplus]. It can support people who specialise in crafts.
Written [records] add information to material remains. A dated document can place an event on a timeline.`,
  10: `A fortified place used for defence is a [fort]. High ground offered a view over surrounding routes.
Devotional poets shared ideas through [bhakti]. Songs in familiar languages reached ordinary people.
The family associated with Shahaji and Shivaji was the [Bhonsale] family. A family tree shows relationships between generations.
Shivaji was born at [Shivneri]. Locate the fort near Junnar on a map of Maharashtra.
Shivaji learned about the terrain of the [Maval] region. Local knowledge helped people travel through hill passes.
The ideal of governing oneself was called [Swaraj]. Discuss why local participation matters.
The capture of [Torna] was an early step in building Swaraj. A fort could control nearby routes.
Building a state required dealing with local [rivals]. Compare the goals of two groups in the chapter.
The encounter with Afzal Khan took place near [Pratapgad]. Trace the approach to the fort on a map.
Baji Prabhu helped defend the pass at [Ghodkhind]. A narrow pass limits how many people can move together.
Shivaji led a surprise attack on Shaistakhan at [Lal Mahal]. This building is associated with Pune.
An agreement between opposing sides is a [treaty]. The agreement at Purandar is one example.
Shivaji escaped from [Agra] and returned to the Deccan. Mark the two locations on a map.
Tanaji Malusare is remembered for the capture of [Kondhana]. The fort is also known as Sinhagad.
The coronation of Shivaji took place at [Raigad]. A coronation formally recognises a ruler.
The southern campaign extended into the [Karnataka] region. Compare the route with the western coastal belt.
A [navy] protects routes and territory at sea. Coastal forts supported maritime defence.
Public [welfare] concerns the well-being of people. Protecting farms helps families sustain their livelihoods.`,
};
export function discovery(i, j) {
  const rows =
    topics[{ 28: 57, 34: 56, 35: 8, 37: 58, 38: 59, 39: 58 }[i] ?? i]?.split(
      "\n",
    );
  if (!rows) return;
  if (i === 38) j = 1;
  if (i === 39) j = 5;
  const raw = rows[j],
    answer = raw.match(/\[(.*?)\]/)[1];
  const note = raw.replace("[" + answer + "]", answer);
  const split = note.indexOf(". ");
  const options = [1, 2].map(
    (n) => rows[(j + n) % rows.length].match(/\[(.*?)\]/)[1],
  );
  options.splice((i + j) % 3, 0, answer);
  return {
    note: note.slice(0, split + 1),
    example: note.slice(split + 2),
    tip: "Cover the key term and explain it using a different example.",
    goal: "Connect a key term to evidence from the chapter.",
    quiz: [
      {
        prompt: raw.split(". ")[0].replace("[" + answer + "]", "____") + ".",
        answer,
        options,
        explanation: note,
        difficulty: "Easy",
      },
    ],
  };
}
