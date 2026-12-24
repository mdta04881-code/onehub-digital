
export default async (request) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers
    });
  }

  if (request.method !== "GET") {
    return new Response(
      JSON.stringify({
        success: false,
        message: "Method not supported"
      }),
      { status: 405, headers }
    );
  }

  return new Response(
    JSON.stringify({
      success: true,
      name: "OneHub Digital API",
      status: "online",
      message: "Backend connection successful"
    }),
    { status: 200, headers }
  );
};
