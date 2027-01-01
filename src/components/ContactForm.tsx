import { AlertColor, Button, CircularProgress, FormControl, FormHelperText, InputLabel, MenuItem, Select, SelectChangeEvent, TextField } from '@mui/material'
import React, { ChangeEvent, useState } from 'react'
import Alert from '@/components/Alert'
import { isValidEmail, MAX_MESSAGE_LENGTH, MAX_NAME_LENGTH, sendMail } from '@/services/mail-service'

// error text for each field, empty when the field is valid
interface ErrorState {
  firstName: string;
  email: string;
  subject: string;
  message: string;
}

function ContactForm() {
  const [firstName, setFirstName] = useState<string>('')
  const [lastName, setLastName] = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [subject, setSubject] = useState<string>('')
  const [message, setMessage] = useState<string>('')
  const [response, setResponse] = useState<string>('')
  const [alertSeverity, setAlertSeverity] = useState<AlertColor>('success')
  const [loading, setLoading] = useState<boolean>(false)
  const [errors, setErrors] = useState<ErrorState>({
    firstName: '',
    email: '',
    subject: '',
    message: ''
  })

  const handleChange = ({ target }: 
    ChangeEvent<
    HTMLTextAreaElement 
    | HTMLInputElement
    | HTMLSelectElement
    >
    | SelectChangeEvent
    ) => {
    const { name, value } = target
    switch (name) {
      case 'first-name':
        return setFirstName(value);
      case 'last-name':
        return setLastName(value);
      case 'email':
        return setEmail(value);
      case 'subject':
        return setSubject(value);
      case 'message':
        return setMessage(value);
      default:
        console.log('wut')
    }

  }

  const name = `${firstName.trim()} ${lastName.trim()}`.trim()

  const validate = (): boolean => {
    const newErrors: ErrorState = {
      firstName: '',
      email: '',
      subject: '',
      message: ''
    }

    if(!firstName.trim()) {
      newErrors.firstName = 'required field'
    } else if(name.length > MAX_NAME_LENGTH) {
      newErrors.firstName = `please keep your full name to ${MAX_NAME_LENGTH} characters or fewer`
    }

    if(!email.trim()) {
      newErrors.email = 'required field'
    } else if(!isValidEmail(email.trim())) {
      newErrors.email = 'please enter a valid email, like name@example.com'
    }

    if(!subject) {
      newErrors.subject = 'please select a subject'
    }

    const messageLength = message.trim().length
    if(!messageLength) {
      newErrors.message = 'required field'
    } else if(messageLength > MAX_MESSAGE_LENGTH) {
      newErrors.message = `your message is ${messageLength} characters, please shorten it to ${MAX_MESSAGE_LENGTH} or fewer`
    }

    setErrors(newErrors)
    return !Object.values(newErrors).some(Boolean)
  }

  const clearForm = () => {
    setFirstName('')
    setLastName('')
    setEmail('')
    setSubject('')
    setMessage('')
  }

  const handleSendEmail = async(e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    if(loading || !validate()) return

    // reset so the alert shows again if the same error comes back
    setResponse('')
    setLoading(true)
    try {
      await sendMail({
        name,
        senderEmail: email.trim(),
        message: message.trim(),
        flag: `subject: ${subject}`
      })
      setAlertSeverity('success')
      setResponse('Thank you for reaching out! Tony will get back to you as soon as possible.')
      clearForm()
    } catch(err) {
      setAlertSeverity('error')
      setResponse((err as Error).message)
    } finally {
      setLoading(false)
    }
  }


  return (
    <div className='relative p-10 mt-32 mx-auto max-w-fit border-2 border-dark_green rounded-lg'>
      <p className='ml-6 mb-6 text-4xl text-eerie_black italic'>
        Contact
      </p>
      <div className='flex flex-col md:flex-row justify-around'>
        <div className='mx-12'>
          <div className='m-6'>
            <TextField
              error={Boolean(errors.firstName)}
              helperText={errors.firstName}
              variant='outlined'
              label='first name'
              color={errors.firstName ? 'error' : 'dark_green'}
              name='first-name'
              id='first_name'
              value={firstName}
              onChange={handleChange}
            />
          </div>
          <div className='m-6'>
            <TextField
              variant='outlined'
              label='last name'
              color='dark_green'
              name='last-name'
              id='last_name'
              value={lastName}
              onChange={handleChange}
            />
          </div>
          <div className='m-6'>
            <TextField
              error={Boolean(errors.email)}
              helperText={errors.email} 
              variant='outlined'
              label='email'
              color={errors.email ? 'error' : 'dark_green'}
              name='email'
              id='email'
              value={email}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className='mx-12'>
          <div className='m-6'>
            <FormControl
              sx={{
                minWidth: 194
              }}  
            >
              <InputLabel 
                id='subject-label'
                sx={{
                  color: errors.subject ? '#d53a3a' : '#44633f',
                  '&.Mui-focused': {
                    color: errors.subject ? '#d53a3a' : '#44633f',
                  }
                }}
              >
                subject
              </InputLabel>
              <Select
                error={Boolean(errors.subject)}
                label='subject'
                labelId='subject-label'
                color={errors.subject ? 'error' : 'dark_green'}
                name='subject'
                id='subject'
                value={subject}
                onChange={handleChange}
              >
                <MenuItem value='speaking'>
                  I&rsquo;m interested in booking you for a speaking event
                </MenuItem>
                <MenuItem value='podcast'>
                  I&rsquo;m curious about the podcast
                </MenuItem>
                <MenuItem value='books'>
                  I&rsquo;d like to know more about your books
                </MenuItem>
                <MenuItem value='hello'>
                  I just want to say hello!
                </MenuItem>
              </Select>
              <FormHelperText
                error={Boolean(errors.subject)}
              >
                {errors.subject}
              </FormHelperText>
            </FormControl>
          </div>
          <div className='m-6 mt-8'>
            <TextField
              error={Boolean(errors.message)}
              helperText={errors.message}
              variant='outlined'
              label='message'
              color='dark_green'
              name='message'
              id='message'
              multiline
              rows={4}
              fullWidth
              value={message}
              onChange={handleChange}
            />
          </div>
        </div>
      </div>
      <div className='max-w-fit mx-auto'>
        <Button
          variant='outlined'
          color='dark_green'
          onClick={handleSendEmail}
          disabled={loading}
        >
          send email
        </Button>
      </div>
      {loading &&
        <div 
          className='absolute h-full w-full top-0 left-0 flex justify-center items-center backdrop-blur-sm z-10'
        >
          <div className='w-fit h-fit'>
            <CircularProgress 
              color='success'
            />
          </div>
        </div>
      }
      <Alert
        severity={alertSeverity}
        message={response}
      />
    </div>
  )
}

export default ContactForm
