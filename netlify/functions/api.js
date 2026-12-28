import serverless from 'serverless-http';
import app from '../../server/app.js';

// Netlify terminates HTTPS in front of the function.
app.set('trust proxy', 1);
const handle = serverless(app);

export const handler = async (event, context) => {
  // Netlify can pass either the original URL or the function URL after a rewrite.
  const normalize = path => path?.replace(/^\/\.netlify\/functions\/api(?=\/|$)/, '/api');
  const normalized = { ...event };
  if (event.path) normalized.path = normalize(event.path);
  if (event.rawPath) normalized.rawPath = normalize(event.rawPath);
  return handle(normalized, context);
};
