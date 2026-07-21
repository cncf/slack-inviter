// Netlify serverless function: returns the Slack shared invite link only after
// the visitor confirms they've read both sets of guidelines.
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

  if (!coc || !slackGuidelines) {
    return json(400, {
      error: "You must confirm you've read both guidelines.",
    });
  }

  return json(200, { inviteUrl });
};
