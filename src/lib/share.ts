export async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // The clipboard is blocked on plain http, e.g. trying this out over home Wi-Fi.
    const box = document.createElement('textarea');
    box.value = text;
    box.style.position = 'fixed';
    document.body.appendChild(box);
    box.select();
    const ok = document.execCommand('copy');
    box.remove();
    return ok;
  }
}

export const whatsapp = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
export const sms = (text: string) => `sms:?&body=${encodeURIComponent(text)}`;

export const inviteText = (name: string, link: string) =>
  `Hi ${name}. When I have a really bad day, could you be one of the people I ask? This explains it, and it\u2019s fine to say no: ${link}`;

export const pressText = (level: 'heavy' | 'bad' | 'now', link: string, practice = false) =>
  practice ? `This is only a practice and I\u2019m okay. I\u2019m trying out how to ask for help: ${link}`
  : level === 'now' ? `I\u2019m not safe on my own right now. Please open this: ${link}` : `I\u2019m having a ${level} day. This says how you can help: ${link}`;

/** A link made on localhost opens nothing on anybody else's phone. */
export const onlyHere = () => ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
