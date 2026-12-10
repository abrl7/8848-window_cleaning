import { test, mock } from "node:test";
import assert from "node:assert/strict";

// Pretend a Resend key is configured, then load the modules that read it.
process.env.RESEND_API_KEY = "re_test_fake_key";
const { sendEmail } = await import("../src/email/send.js");
const { notifyNewQuote } = await import("../src/email/notify.js");

const quote = {
  services: ["eavestrough-cleaning"],
  scope: "outside",
  extras: [],
  propertyType: "House",
  address: "1 Main St",
  city: "Toronto",
  postalCode: "M5V 2T6",
  name: "Sam",
  phone: "4165550100",
  email: "sam@example.com",
  contactMethod: "Email",
};

test("sendEmail strips line breaks from the subject (header injection)", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () => Response.json({ id: "abc" }));
  await sendEmail({ to: "a@example.com", subject: "Hi\r\nBcc: victim@example.com", text: "x", html: "x" });
  const body = JSON.parse(fetchMock.mock.calls[0].arguments[1].body);
  assert.equal(body.subject, "Hi Bcc: victim@example.com");
});

test("sendEmail throws when the provider rejects the email", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response("bad key", { status: 401 }));
  await assert.rejects(sendEmail({ to: "a@example.com", subject: "s", text: "t", html: "h" }), /401/);
});

test("notifyNewQuote never throws, even if every email fails", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    throw new Error("network down");
  });
  const errorLog = t.mock.method(console, "error", () => {});
  await assert.doesNotReject(notifyNewQuote(quote, 42));
  assert.equal(errorLog.mock.callCount(), 2);
  // Logs mention the quote id but not the customer's email address.
  const logged = errorLog.mock.calls.map((c) => c.arguments.join(" ")).join("\n");
  assert.match(logged, /Quote #42/);
  assert.ok(!logged.includes("sam@example.com"));
});

mock.restoreAll();
