package in.smartplay;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;

@RestController
@RequestMapping("/v1")
class Records {
    private final JdbcTemplate db;
    private final byte[] credential;

    Records(JdbcTemplate db, @Value("${smartplay.key}") String secret) {
        if (secret.isBlank() || secret.length() < 32) throw new IllegalArgumentException("Set a strong service key");
        this.db = db;
        credential = ("Bearer " + secret).getBytes(StandardCharsets.UTF_8);
    }

    record Command(String op, String key, String value, String match, boolean create,
                   String cursor, boolean directories, Integer limit) {}
    record Row(String key, String value, String etag) {}

    // The Worker verifies Firebase and enforces account and classroom permissions.
    // This endpoint is only for the trusted application, never browser clients.
    @PostMapping("/records")
    Object records(@RequestHeader(value="Authorization",defaultValue="") String auth,
                   @RequestBody Command cmd) {
        if (!MessageDigest.isEqual(credential, auth.getBytes(StandardCharsets.UTF_8)))
            throw new ResponseStatusException(UNAUTHORIZED);
        String key = cmd.key();
        if (key == null || key.length()>700 || key.isBlank() || cmd.op()==null)
            throw new ResponseStatusException(BAD_REQUEST);
        return switch (cmd.op()) {
            case "get" -> db.query("SELECT record_id,payload,revision FROM learning_records WHERE record_id=?",
                (rs,n)-> new Row(rs.getString(1),rs.getString(2),rs.getString(3)),key)
                .stream().findFirst();
            case "put" -> write(cmd);
            case "delete" -> Map.of("deleted", db.update("DELETE FROM learning_records WHERE record_id=?",key));
            case "list" -> list(cmd);
            default -> throw new ResponseStatusException(BAD_REQUEST);
        };
    }

    private Map<String,Object> write(Command c) {
        if (c.value()==null || c.value().length()>1000000 || (c.match()!=null && c.create()))
            throw new ResponseStatusException(BAD_REQUEST);
        String version=UUID.randomUUID().toString();
        int changed;
        if(c.match()!=null) {
            changed=db.update("UPDATE learning_records SET payload=?,revision=? WHERE record_id=? AND revision=?",
                c.value(),version,c.key(),c.match());
        } else {
            String sql="INSERT INTO learning_records(record_id,payload,revision) VALUES(?,?,?)";
            try {
                changed=c.create()?db.update(sql,c.key(),c.value(),version):
                    db.update(sql+" ON DUPLICATE KEY UPDATE payload=?,revision=?",c.key(),c.value(),version,c.value(),version);
            } catch(DuplicateKeyException e) { changed=0; }
        }
        return Map.of("saved", changed>0, "etag", version);
    }

    private Object list(Command c) {
        int size=Math.max(1,Math.min(1000,c.limit()==null?1000:c.limit()));
        String pattern=c.key().replace("!","!!").replace("%","!%").replace("_","!_")+"%";
        if(c.directories()) {
            var prefixes=db.queryForList("""
                SELECT DISTINCT LEFT(record_id,LOCATE('/',record_id,CHAR_LENGTH(?)+1)) AS folder
                FROM learning_records WHERE record_id LIKE ? ESCAPE '!'
                AND LOCATE('/',record_id,CHAR_LENGTH(?)+1)>0 ORDER BY folder LIMIT ?
                """, String.class,c.key(),pattern,c.key(),size+1);
            return Map.of("delimitedPrefixes",prefixes.stream().limit(size).toList(),"truncated",prefixes.size()>size);
        }
        var keys=db.queryForList("""
            SELECT record_id FROM learning_records WHERE record_id LIKE ? ESCAPE '!' AND record_id>?
            ORDER BY record_id LIMIT ?
            """,String.class,pattern,c.cursor()==null?"":c.cursor(),size+1);
        return Map.of("objects",keys.stream().limit(size).map(k->Map.of("key",k)).toList(),
            "truncated",keys.size()>size,"cursor",keys.size()>size?keys.get(size-1):"");
    }
}
