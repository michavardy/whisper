import React from 'react';
import { Link } from "react-router";

// Icon components for the features section.
const HeartIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
);

const BellIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
);

const EyeOffIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a9.97 9.97 0 01-1.563 3.029m0 0l-3.59 3.59" />
    </svg>
);

export default function Landing() {
    return (
        <div className="min-h-screen bg-white font-sans text-gray-800">
            {/* Header Section */}
            <header className="absolute top-0 left-0 w-full z-10 p-4 sm:p-6">
                <div className="container mx-auto flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-900">Wiisper</h1>
                    <Link to="/login" className="hidden sm:inline-block bg-transparent text-gray-800 font-semibold py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-100 transition duration-300">
                        Sign In
                    </Link>
                </div>
            </header>

            <main>
                {/* Hero Section */}
                <section className="relative pt-24 sm:pt-32 pb-16">
                    <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">

                        {/* Left Column: Text content */}
                        <div className="text-center lg:text-left">
                            <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight">
                                Wiisper
                            </h1>
                            <p className="mt-4 text-xl text-gray-600">
                                Be there when it matters
                            </p>
                            <Link
                                to="/registration"
                                className="mt-6 inline-block bg-blue-600 text-white font-semibold py-2.5 px-6 rounded-lg text-base sm:text-lg hover:bg-blue-700 transition duration-300 transform hover:scale-105 shadow-md"
                            >
                                Get Started
                            </Link>
                        </div>

                        {/* Right Column: Phone Mockup (smaller/shorter, with icons back) */}
                        <div className="flex justify-center items-center">
                            <div className="relative w-full max-w-xs mx-auto">
                                <div className="relative z-10 bg-gray-900 border-8 border-gray-800 rounded-[2rem] shadow-2xl h-[500px]">
                                    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-16 h-4 bg-gray-800 rounded-full"></div>
                                    <div className="p-4 h-full text-white">
                                        {/* Mock App UI */}
                                        <div className="flex justify-between items-center mb-4">
                                            <h2 className="text-xl font-bold">Wiisper</h2>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.25 6.75L18.75 8.25L21 6M12 21.75C16.9706 21.75 21 17.7206 21 12.75C21 7.77944 16.9706 3.75 12 3.75C7.02944 3.75 3 7.77944 3 12.75C3 17.7206 7.02944 21.75 12 21.75Z" /></svg>
                                        </div>
                                        <p className="text-sm text-gray-400 mb-2">Monitor Status</p>
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between items-center bg-gray-800 p-2 rounded-lg">
                                                <span className="font-medium">Garret</span>
                                                <span className="text-green-400 font-semibold">Active</span>
                                                <span className="text-gray-400 text-xs">12d</span>
                                            </div>
                                            <div className="flex justify-between items-center bg-gray-800 p-2 rounded-lg">
                                                <span className="font-medium">Angela</span>
                                                <span className="text-green-400 font-semibold">Active</span>
                                                <span className="text-gray-400 text-xs">31d</span>
                                            </div>
                                            <div className="flex justify-between items-center bg-gray-800 p-2 rounded-lg">
                                                <span className="font-medium">Andrew</span>
                                                <span className="text-gray-500">offline</span>
                                                <a href="#" className="text-blue-400 text-xs hover:underline">Get Link</a>
                                            </div>
                                        </div>

                                        {/* Bottom nav icons (restored) */}
                                        <div className="absolute bottom-0 left-0 right-0 bg-gray-800/50 backdrop-blur-sm p-3 rounded-b-[2rem]">
                                            <div className="flex justify-around items-center">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.563.563 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                                                </svg>
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="py-20 bg-gray-50">
                    <div className="container mx-auto px-6 text-center">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                            Your Child's Digital Safety, Our Priority
                        </h2>
                        <div className="mt-16 grid md:grid-cols-3 gap-12">
                            <div className="flex flex-col items-center">
                                <HeartIcon />
                                <h3 className="text-xl font-semibold mb-2">Real Time Monitor</h3>
                                <p className="text-gray-600">
                                    Stay updated with continuous monitoring and insights.
                                </p>
                            </div>
                            <div className="flex flex-col items-center">
                                <BellIcon />
                                <h3 className="text-xl font-semibold mb-2">Notifications and Alerts</h3>
                                <p className="text-gray-600">
                                    Receive immediate alerts for any concerning activity.
                                </p>
                            </div>
                            <div className="flex flex-col items-center">
                                <EyeOffIcon />
                                <h3 className="text-xl font-semibold mb-2">Privacy Focused</h3>
                                <p className="text-gray-600">
                                    Built with privacy at its core to protect your family's data.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer Section */}
            <footer className="bg-white py-8">
                <div className="container mx-auto px-6 text-center text-gray-500">
                    <p>&copy; {new Date().getFullYear()} Wiisper. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
