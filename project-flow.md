# Project Flow

1. Whenever we hit the main page of the application, say localhost:3000 (in development), the protected route validates the user
   - If the user is logged in, it initialized a new chat(default property) and shows the PulseChatGPT main page along with the conversatins in the left sidebar
   - If the user is not logged in, it redirects to the Clerk's login page
2. When we press "enter" or send
   - It executes the "sendMessage" function from use chat
   - executes the AI related function along with the data passed into it
   - endpoint: /ai/chat, where we have the main backend of AI
   > App/api/chat/route.js have the POST endpoint, which is being executed
   