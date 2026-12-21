import { startNewChat } from '@/features/home/actions/start-new-chat'
import { redirect } from 'next/navigation';
import React from 'react'

const page = async () => {

  // Whenever the user gets in to the application, simply create a conversation and redirects the user in that conversation page

  const conversationid = await startNewChat();

  redirect(`/c/${conversationid}`);
}

export default page