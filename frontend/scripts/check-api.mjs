const target = process.env.VITE_API_PROXY_TARGET || 'https://miva-charity-api.rumptycloud.app';
const checks = ['/health', '/api/events/', '/api/news/', '/api/gallery/', '/api/resources/'];
for (const path of checks) {
  try {
    const response = await fetch(`${target.replace(/\/$/, '')}${path}`);
    console.log(`${response.status} ${path}`);
  } catch (error) {
    console.error(`FAILED ${path}: ${error.message}`);
    process.exitCode = 1;
  }
}
