// One fresh, time-limited browser worker per beginner exercise. Never runs on a host.
const base='https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
const harness=`
import ast
tree = ast.parse(exercise, mode="exec")
allowed = set("Module Expr Assign AugAssign Name Constant List Tuple Dict Set BinOp UnaryOp BoolOp Compare If For Call keyword Subscript Slice Load Store Add Sub Mult Div FloorDiv Mod UnaryAdd UAdd USub Not And Or Eq NotEq Lt LtE Gt GtE In NotIn Break Continue Pass IfExp".split())
functions = {"print": print, "range": range, "len": len, "sum": sum, "min": min, "max": max, "round": round, "str": str, "int": int, "float": float, "abs": abs, "sorted": sorted, "enumerate": enumerate}
nodes = list(ast.walk(tree))
if len(nodes) > 800:
    raise ValueError("Keep this practice exercise small (800 syntax nodes).")
for node in nodes:
    if type(node).__name__ not in allowed:
        raise ValueError("Not supported in Python Practice: " + type(node).__name__)
    if isinstance(node, ast.Name) and (node.id.startswith("_") or (isinstance(node.ctx, ast.Store) and node.id in functions)):
        raise ValueError("Reserved name: " + node.id)
    if isinstance(node, ast.Call) and (not isinstance(node.func, ast.Name) or node.func.id not in functions):
        raise ValueError("Call only beginner built-ins such as print, len, sum and range. Imports and file access are not supported.")
context = {"__builtins__": functions}
exec(compile(tree, "<practice>", "exec"), context, context)
`;
self.onmessage=async ({data:source})=>{
 let output='';
 const append=str=>{output=(output+str.slice(0,8000)+'\n').slice(0,8000);};
 try{
  importScripts(base+'pyodide.js');
  const py=await loadPyodide({indexURL:base,stdout:append,stderr:append});
  self.postMessage({ready:true});
  py.globals.set('exercise',source);
  py.runPython(harness);
  self.postMessage({output:output||'Finished. Use print(...) to see a result.'});
 }catch(err){self.postMessage({output:output+String(err.message||err).slice(-3000),error:true});}
};
