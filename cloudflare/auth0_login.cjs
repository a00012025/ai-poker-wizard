// Auth0 Post Login Action. Deploy separately from the Cloudflare Workers.
exports.onExecutePostLogin = async (event, api) => {
  const config = event.secrets;
  const client = event.client?.client_id;
  if (!client || !config.APW_CLIENTS.split(',').some(id => id.trim() === client)) return;

  const {user, connection} = event;
  const deny = () => api.access.deny('MCP account unavailable');
  if (connection?.name !== 'telegram-oidc') return deny();
  const actor = String(user.telegram_id ?? '');
  if (!/^[1-9][0-9]{0,15}$/.test(actor) || Number(actor) >= 2 ** 52) return deny();
  api.accessToken.setCustomClaim(config.APW_ACTOR_CLAIM, actor);
};
