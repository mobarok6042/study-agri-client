import { useState } from "react";
import emailjs from "@emailjs/browser";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EMAILJS_PUBLIC_KEY, EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID } from "@/lib/emailjs.js";
import { CONTACT } from "@/lib/contact-info.js";

const initialForm = { name: "", email: "", type: "opinion", message: "" };

const TYPE_LABELS = { opinion: "Opinion / Feedback", complaint: "Complaint" };

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = "Please enter a valid email.";
  if (values.message.trim().length < 10) errors.message = "Message should be at least 10 characters.";
  return errors;
}

function FieldError({ message }) {
  return message ? <p className="text-sm text-destructive">{message}</p> : null;
}

export default function Contact() {
  const [values, setValues] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setSubmitted(false);
    setSendError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (!EMAILJS_PUBLIC_KEY) {
      setSendError("The contact form is not set up yet. Please try again later.");
      return;
    }

    const typeLabel = TYPE_LABELS[values.type];
    setSending(true);
    setSendError("");
    try {
      // The "StudyAgri Contact" template uses {{name}}, {{email}} (also its Reply-To) and {{message}}.
      // The message type has no field of its own there, so it leads the message text.
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          name: values.name.trim(),
          email: values.email.trim(),
          message: `[${typeLabel}] ${values.message.trim()}`,
          message_type: typeLabel,
        },
        { publicKey: EMAILJS_PUBLIC_KEY }
      );
      setSubmitted(true);
      setValues(initialForm);
    } catch (err) {
      console.error("EmailJS send failed:", err);
      setSendError("Your message could not be sent. Please try again in a moment.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="py-20">
      <div className="mx-auto grid w-[min(1140px,92%)] items-start gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <span className="text-sm font-bold uppercase tracking-widest text-[#36a269]">Contact</span>
          <h2 className="mt-2 text-3xl font-bold text-brand md:text-4xl">
            Share a Complaint or Opinion
          </h2>
          <p className="mt-4 text-muted-foreground">
            Have a concern about a product, a feeding method, or our content? Or want to share
            your thoughts? We read every message and use it to improve.
          </p>
          <ul className="mt-6 space-y-3">
            <li>📧 <a href={`mailto:${CONTACT.email}`} className="hover:underline">{CONTACT.email}</a></li>
            <li>📞 <a href={`tel:${CONTACT.phone}`} className="hover:underline">{CONTACT.phone}</a></li>
            <li>📍 {CONTACT.location}</li>
          </ul>
        </div>

        <Card>
          <CardContent className="p-6 md:p-8">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" name="name" placeholder="Your name" value={values.name} onChange={handleChange} />
                  <FieldError message={errors.name} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" placeholder="you@example.com" value={values.email} onChange={handleChange} />
                  <FieldError message={errors.email} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Type of message</Label>
                <Select
                  value={values.type}
                  onValueChange={(type) => setValues((v) => ({ ...v, type }))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="opinion">Opinion / Feedback</SelectItem>
                    <SelectItem value="complaint">Complaint</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Your message</Label>
                <Textarea
                  id="message"
                  name="message"
                  rows={5}
                  placeholder="Write your complaint or opinion here..."
                  value={values.message}
                  onChange={handleChange}
                />
                <FieldError message={errors.message} />
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={sending}>
                {sending ? "Sending..." : "Send Message"}
              </Button>

              {sendError && (
                <Alert variant="destructive">
                  <AlertDescription>{sendError}</AlertDescription>
                </Alert>
              )}

              {submitted && (
                <Alert>
                  <AlertTitle>Thank you!</AlertTitle>
                  <AlertDescription>Your message has been sent. We will read it soon.</AlertDescription>
                </Alert>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
