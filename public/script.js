const form = document.getElementById("invite-form");
const cocInput = document.getElementById("coc");
const slackInput = document.getElementById("slack-guidelines");
const noProxySolicitingInput = document.getElementById("no-proxy-soliciting");
const noAiTrainingInput = document.getElementById("no-ai-training");
const submitBtn = document.getElementById("submit-btn");
const message = document.getElementById("message");

function setMessage(text, type) {
  message.textContent = text;
  message.className = "message" + (type ? " " + type : "");
}

function showInviteLink(url) {
  message.className = "message success";
  message.innerHTML =
    'Thanks! If you are not redirected, ' +
    '<a href="' + encodeURI(url) + '">click here to join our Slack</a>.';
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage("", "");

  if (
    !cocInput.checked ||
    !slackInput.checked ||
    !noProxySolicitingInput.checked ||
    !noAiTrainingInput.checked
  ) {
    setMessage("Please confirm all required statements.", "error");
    return;
  }

  submitBtn.disabled = true;
  setMessage("One moment…", "");

  try {
    const response = await fetch("/.netlify/functions/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        coc: cocInput.checked,
        slackGuidelines: slackInput.checked,
        noProxySoliciting: noProxySolicitingInput.checked,
        noAiTraining: noAiTrainingInput.checked,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (response.ok && data.inviteUrl) {
      showInviteLink(data.inviteUrl);
      window.location.href = data.inviteUrl;
    } else {
      setMessage(
        data.error || "Something went wrong. Please try again later.",
        "error"
      );
      submitBtn.disabled = false;
    }
  } catch (err) {
    setMessage("Network error. Please try again later.", "error");
    submitBtn.disabled = false;
  }
});
