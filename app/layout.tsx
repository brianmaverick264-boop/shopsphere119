import type {ReactNode} from 'react'
import Link from 'next/link'
import './style.css'
export const metadata={title:'ShopSphere',description:'Your shopping account'}
export default function Layout({children}:{children:ReactNode}){return <html lang="en"><body><header><Link href="/">ShopSphere</Link><nav><Link href="/dashboard">Dashboard</Link></nav></header>{children}</body></html>}