"""The coach uses the same typed solver registry as the public MCP transport."""
import json
from src.post_session.argument_errors import ACCESS_HINT, tool_hint
from src.post_session.hand_tools import local_tool


class Coach:
    def __init__(self,uid,client,tools):
        self.uid,self.client,self.tools=uid,client,tools

    async def coach_tools(self,user_id):
        if user_id!=self.uid:
            return []
        return [dict(type="function",name=t["name"],description=t["description"],
                     parameters=t["inputSchema"],strict=False) for t in self.tools]

    async def call_tool(self, user_id, name, args, *, on_chart=None):
        if user_id!=self.uid:
            return json.dumps({"status": "access_denied", "reason": ACCESS_HINT})
        try:
            if name=='get_coaching_guide':
                from src.post_session.guide import coaching_guide
                result=coaching_guide(args.get('workflow','overview'))
            elif name in ('evaluate_hand','validate_hand','resolve_icm_spot'):
                result=local_tool(name,args)
            else:
                from src.post_session.worker_nodes import call
                result=call(name,user_id,args,client=self.client)
                if name=='query_range_chart':
                    content = result["content"]
                    text = content[0]["text"]
                    if on_chart and len(content) > 1 and content[1].get("mimeType") == "image/png":
                        on_chart(text, content[1]["data"])
                    return text
            return json.dumps(result,ensure_ascii=False,allow_nan=False)
        except Exception as exc:
            return json.dumps({"status": "tool_error", "reason": tool_hint(name, exc)})
