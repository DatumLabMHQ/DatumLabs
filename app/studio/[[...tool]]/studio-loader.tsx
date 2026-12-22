"use client"

import dynamic from "next/dynamic"

export const StudioLoader = dynamic(() => import("./studio-app"), { ssr: false, loading: () => <p>Loading the editor…</p> })
