import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { siteRouter } from './site'
import '@fontsource-variable/dm-sans/index.css'
import './style.css'

const root = document.getElementById('root')!
const router = await siteRouter()
createRoot(root).render(<RouterProvider router={router} />)
