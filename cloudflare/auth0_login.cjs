// Auth0 Post Login Action. Deploy separately from the Cloudflare Workers.
exports.onExecutePostLogin = async (event, api) => {
  const config = event.secrets;
  const client = event.client?.client_id;
  if (!client || !config.APW_CLIENTS.split(',').some(id => id.trim() === client)) return;

  const {user, connection} = event;
  const deny = () => api.access.deny('MCP account unavailable');
  let actor;
  if (connection?.name === 'telegram-oidc') {
    actor = String(user.telegram_id ?? '');
    if (!/^[1-9][0-9]{0,15}$/.test(actor) || Number(actor) >= 2 ** 52) return deny();
  } else if (connection?.name === 'Username-Password-Authentication') {
    actor = user.app_metadata?.apw_user_id;
    if (client !== config.APW_CHATGPT_CLIENT ||
        !config.APW_REVIEWER_SUB || user.user_id !== config.APW_REVIEWER_SUB ||
        user.app_metadata?.apw_role !== 'chatgpt_reviewer' ||
        typeof actor !== 'string' || actor !== config.APW_REVIEWER_ID ||
        !/^[1-9][0-9]{15}$/.test(actor) ||
        Number(actor) < 2 ** 52 || !Number.isSafeInteger(Number(actor))) return deny();
  } else {
    return deny();
  }
  api.accessToken.setCustomClaim(config.APW_ACTOR_CLAIM, actor);
};
