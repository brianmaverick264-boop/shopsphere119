import type {ReactNode} from 'react'
import Link from 'next/link'
import {SpeedInsights} from '@vercel/speed-insights/next'
import './style.css'
export const metadata={title:'ShopSphere119 Finance',description:'Personal finance management'}
export default function Layout({children}:{children:ReactNode}){return <html lang="en-GB"><body><header><Link href="/">ShopSphere119 Finance</Link><nav><Link href="/dashboard">Dashboard</Link></nav></header>{children}<SpeedInsights /></body></html>}