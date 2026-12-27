import java.nio.file.*;
import java.util.*;
import org.yaml.snakeyaml.Yaml;
import org.yaml.snakeyaml.LoaderOptions;
import org.yaml.snakeyaml.constructor.SafeConstructor;
public class YamlCheck {
 static Map<String,Object> read(Path p) throws Exception {LoaderOptions o=new LoaderOptions();o.setCodePointLimit(20000000);o.setMaxAliasesForCollections(1000);o.setAllowDuplicateKeys(false);return (Map<String,Object>)new Yaml(new SafeConstructor(o)).load(Files.readString(p));}
 static List<Map<String,Object>> list(Map<String,Object> x,String k) {return (List<Map<String,Object>>)x.get(k);}
 static Map<String,Map<String,Object>> idx(List<Map<String,Object>> a){Map<String,Map<String,Object>> m=new LinkedHashMap<>();for(var x:a){String id=(String)x.get("id");if(m.put(id,x)!=null)throw new IllegalStateException("duplicate "+id);}return m;}
 static void ok(boolean test,String message){if(!test)throw new IllegalStateException(message);System.out.println("PASS | "+message);}
 public static void main(String[] args)throws Exception {
  Path p=Path.of(args[0]);var matrix=read(p.resolve("COMPETENCY-MATRIX.yaml"));var source=read(p.resolve("APPROVED-02-AI-ENGINEERING-COMPETENCY-CATALOG-v1.0.yaml"));var mapping=read(p.resolve("COMPETENCY-MAPPING.yaml"));var deps=read(p.resolve("COMPETENCY-DEPENDENCIES.yaml"));var rubric=read(p.resolve("COMPETENCY-RUBRIC.yaml"));var graph=read(p.resolve("APPROVED-02-AI-ENGINEERING-DEPENDENCY-GRAPH.yaml"));
  var m=idx(list(matrix,"competencies"));var a=idx(list(source,"competencies"));ok(m.size()==647&&a.size()==345,"YAML parsed; 647 matrix and 345 AI IDs unique");
  String[] fields={"name","responsibility","primary_owner","source_ids","priority"};for(var e:a.entrySet())for(String field:fields)if(!Objects.equals(e.getValue().get(field),m.get(e.getKey()).get(field)))throw new IllegalStateException(e.getKey()+" "+field);ok(true,"AI authoritative definitions, source IDs and priorities match 02");
  Map<String,Integer> counts=new TreeMap<>();for(var e:a.values())counts.merge((String)e.get("priority"),1,Integer::sum);ok(counts.equals(Map.of("P0",174,"P1",129,"P2",32,"P3",10)),"AI priority partition 174/129/32/10");
  for(var e:a.entrySet())for(String k:List.of("family_refs","activation_gates","shared_contract_refs"))if(!Objects.equals(e.getValue().get(k),m.get(e.getKey()).get("approved_02_"+k)))throw new IllegalStateException(e.getKey()+" "+k);ok(true,"approved AI family, gate and contract references preserved");
  var sm=list(mapping,"source_mapping");var sm02=list(source,"source_mapping");Map<Object,Object> oldmap=new HashMap<>();for(var x:sm)oldmap.put(x.get("source_id"),x.get("canonical_id"));for(var x:sm02)if(!Objects.equals(oldmap.get(x.get("source_id")),x.get("canonical_id")))throw new IllegalStateException("mapping "+x.get("source_id"));ok(sm02.size()==347,"all 347 AI source-to-canonical mappings match 02");ok(sm.size()==649&&sm.stream().allMatch(x->m.containsKey(x.get("canonical_id"))),"649 source mappings resolve");
  var edges=list(deps,"edges");ok(edges.size()==35&&edges.stream().allMatch(x->m.containsKey(x.get("consumer"))&&m.containsKey(x.get("provider"))),"35 proposed competency dependency edges resolve");
  var gates=list(source,"activation_gates");int n=0;for(var gate:gates)for(Object id:(List<?>)gate.get("required_competencies")){if(!a.containsKey(id))throw new IllegalStateException("missing gate id "+id);n++;}ok(n==177,"177 approved gate references resolve");
  ok(list(graph,"edges").size()==75,"approved 02 discipline graph retains 75 edges");
  var sw=read(p.resolve("../03-ONAYLI/SOFTWARE-ENGINEERING-COMPETENCY-CATALOG.yaml"));var om=read(p.resolve("../04-ONAYLI/ORGANIZATIONAL-MANAGEMENT-COMPETENCY-CATALOG.yaml"));List<Map<String,Object>> all=new ArrayList<>(list(sw,"competencies"));for(var t:list(sw,"technology_profiles"))all.addAll(list(t,"competencies"));all.addAll(list(om,"competencies"));ok(all.size()==302,"approved SW and OM source records loaded");for(var r:all){var actual=m.get(r.get("id"));if(actual==null)throw new IllegalStateException("missing "+r.get("id"));for(String k:List.of("name","responsibility","primary_owner"))if(!Objects.equals(r.get(k),actual.get(k)))throw new IllegalStateException(r.get("id")+" "+k);}ok(true,"302 SW/OM names, responsibilities and ownership match approved sources");
  ok(m.values().stream().allMatch(x->x.get("required_level")==null&&x.get("validated_level")==null&&x.get("certified_level")==null),"no levels or certifications falsely assigned");
  ok(list(rubric,"rubrics").size()==30,"30 proposed rubrics parse");
  System.out.println("LIMITS | source graph is discipline-level; semantic graph closure, 05 decisions, runtime evidence and user approval remain open.");
 }
}

