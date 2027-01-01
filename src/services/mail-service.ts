// The API uses clientName to decide who gets the email. It has to match this
// site's key in the API's MAIL_CLIENTS exactly.
const CLIENT_NAME = 'tonyventrella.com'

export const MAX_NAME_LENGTH = 100
export const MAX_MESSAGE_LENGTH = 5000
const MAX_EMAIL_LENGTH = 254

// One plain address, same pattern as the API
const EMAIL_PATTERN = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/

const DEFAULT_ERROR = 'Sorry, your message could not be sent. Please try again later.'

type MailMessage = {
  name: string;
  senderEmail: string;
  message: string;
  // extra line the API adds to the end of the email
  flag?: string;
}

export const isValidEmail = (email: string): boolean =>
  email.length <= MAX_EMAIL_LENGTH && EMAIL_PATTERN.test(email)

// Resolves only if the email was sent. Otherwise it throws an Error whose
// message can be shown to the visitor.
export const sendMail = async(mail: MailMessage): Promise<void> => {
  const url = process.env.NEXT_PUBLIC_MAIL_API_URL
  if(!url) {
    console.error('NEXT_PUBLIC_MAIL_API_URL is not set')
    throw new Error(DEFAULT_ERROR)
  }

  let res: Response
  try {
    // Called from the browser, not an API route: the API checks the Origin
    // header and limits submissions by the visitor's IP.
    res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ...mail, clientName: CLIENT_NAME })
    })
  } catch(err) {
    console.error('mail request failed', err)
    throw new Error(DEFAULT_ERROR)
  }

  const json = await res.json().catch(() => null)
  if(res.ok && json?.status === 'success') return

  console.error('mail request rejected', res.status, json)
  // Only these describe something the visitor can act on
  const isVisitorError = res.status === 400 || res.status === 429
  throw new Error(isVisitorError && json?.error ? json.error : DEFAULT_ERROR)
}
