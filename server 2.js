const express = require('express');
const path = require('path');
require('dotenv').config();
const app = express();
app.use(express.json({limit:'1mb'}));
app.use(express.static(path.join(__dirname,'public')));
app.post('/api/chat', async (req,res)=>{
  try {
    const message = String(req.body.message || '').trim();
    if (!message) return res.status(400).json({error:'Please enter a message.'});
    if (!process.env.AI_API_KEY) return res.status(503).json({error:'Server owner must configure AI_API_KEY in .env first.'});
    const endpoint = process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions';
    const model = process.env.AI_MODEL || 'gpt-4o-mini';
    const response = await fetch(endpoint,{method:'POST',headers:{'Authorization':`Bearer ${process.env.AI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model,messages:[{role:'system',content:'You are the helpful assistant for EasyWebTools AI. Be clear, safe and concise.'},{role:'user',content:message}]})});
    const data = await response.json();
    if(!response.ok) return res.status(response.status).json({error:data.error?.message || 'AI provider request failed.'});
    res.json({reply:data.choices?.[0]?.message?.content || 'No answer returned.'});
  } catch(e) { res.status(500).json({error:'Server error. Check server logs and provider settings.'}); }
});
const port=process.env.PORT||3000;
app.listen(port,()=>console.log(`EasyWebTools AI running on port ${port}`));