"""Execute the embedded MCP Apps script with a minimal host and DOM."""
import subprocess

from src.post_session.range_ui import RANGE_UI_HTML


def test_range_error_replaces_previous_image_and_shows_recovery_hint():
    script = RANGE_UI_HTML.split("<script>")[1].split("</script>")[0]
    subprocess.run(["node", "--input-type=commonjs"], check=True, text=True, input="""
const assert=require('node:assert/strict');
const elements={figure:{hidden:true},status:{},title:{},range:{},note:{}};
const document={getElementById:id=>elements[id]};
const window={parent:{postMessage(){}},addEventListener(_,listener){this.receive=listener}};
""" + script + """
const send=data=>window.receive({source:window.parent,data:{jsonrpc:'2.0',...data}});
send({id:1,result:{protocolVersion:'2026-01-26'}});
const show=content=>send({method:'ui/notifications/tool-result',params:{content}});
const meta=data=>({type:'text',text:JSON.stringify(data)});
show([meta({status:'ok'}),{type:'image',mimeType:'image/png',data:'AA=='}]);
assert.equal(elements.figure.hidden,false);
show([meta({status:'no_solution',hint:'Try advance_solver_node'})]);
assert.equal(elements.figure.hidden,true);
assert.equal(elements.status.hidden,false);
assert.match(elements.status.textContent,/advance_solver_node/);
""")
