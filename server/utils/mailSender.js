const mailSender = async (email, title, body, attachments = []) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.MAIL_FROM;
  const senderName = process.env.MAIL_FROM_NAME || "Ecom";

  if (!apiKey || !senderEmail || !email) {
    console.warn("Brevo mail config or recipient missing; skipping email.");
    return null;
  }

  const payload = {
    sender: {
      name: senderName,
      email: senderEmail,
    },
    to: [{ email }],
    subject: title,
    htmlContent: body,
  };

  if (Array.isArray(attachments) && attachments.length > 0) {
    payload.attachment = attachments.map((file) => ({
      name: file.filename || file.name,
      content: Buffer.isBuffer(file.content)
        ? file.content.toString("base64")
        : file.content,
    }));
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      console.error("Brevo mail failed:", response.status, data);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Brevo mailSender error:", error);
    return null;
  }
};

module.exports = mailSender;