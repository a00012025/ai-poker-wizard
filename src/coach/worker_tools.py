"""The coach uses the same typed solver registry as the public MCP transport."""
import json
from src.post_session.argument_errors import ACCESS_HINT, tool_hint
from src.post_session.hand_tools import local_tool


class Coach:
    def __init__(self,uid,client,tools,guide):
        self.uid,self.client,self.tools,self.guide=uid,client,tools,guide

    async def coach_tools(self,user_id):
        if user_id!=self.uid:
            return []
        return [dict(type="function",name=t["name"],description=t["description"],
                     parameters=t["inputSchema"],strict=False) for t in self.tools]

    async def call_tool(self,user_id,name,args):
        if user_id!=self.uid:
            return json.dumps({"status": "access_denied", "reason": ACCESS_HINT})
        try:
            if name=='get_coaching_guide':
                result=self.guide
            elif name in ('evaluate_hand','validate_hand','resolve_icm_spot'):
                result=local_tool(name,args)
            else:
                from src.post_session.worker_nodes import call
                result=call(name,user_id,args,client=self.client)
                if name=='query_range_chart':
                    return result["content"][0]["text"]
            return json.dumps(result,ensure_ascii=False,allow_nan=False)
        except Exception as exc:
            return json.dumps({"status": "tool_error", "reason": tool_hint(name, exc)})
