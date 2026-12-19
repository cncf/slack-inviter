// Netlify serverless function: returns the Slack shared invite link only after
// the visitor accepts all required guidelines and affirmations.
//
// The invite link is stored in the SLACK_INVITE_LINK environment variable and is
// never shipped to the browser in page source — it's only returned once the
// consent checks pass.

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return json(405, { error: "Method not allowed." });
  }

  const inviteUrl = process.env.SLACK_INVITE_LINK;
  if (!inviteUrl) {
    console.error("SLACK_INVITE_LINK environment variable is not set.");
    return json(500, { error: "Server is not configured correctly." });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return json(400, { error: "Invalid request body." });
  }

  const coc = payload.coc === true;
  const slackGuidelines = payload.slackGuidelines === true;
  const noProxySoliciting = payload.noProxySoliciting === true;
  const noAiTraining = payload.noAiTraining === true;

  if (!coc || !slackGuidelines || !noProxySoliciting || !noAiTraining) {
    return json(400, {
      error: "You must confirm all required statements.",
    });
  }

  return json(200, { inviteUrl });
};
