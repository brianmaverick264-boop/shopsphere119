'use client'
import {useFormStatus} from 'react-dom'
export default function SubmitButton({label}:{label:string}){const {pending}=useFormStatus();return <button type="submit" disabled={pending} aria-busy={pending}>{pending?'Please wait…':label}</button>}