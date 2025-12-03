type AuthResponse = {
  access_token: string;
  expires_in: string;
};
export async function getToken() {
  const consumerKey = process.env.CONSUMER_KEY;
  const consumerSecret = process.env.CONSUMER_SECRET;

  const authKey = btoa(`${consumerKey}:${consumerSecret}`);

  const response = await fetch(
    "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
    {
      headers: {
        Authorization: `Basic ${authKey}`,
      },
    },
  );

  const tokenResponse = (await response.json()) as AuthResponse;

  return tokenResponse;
}
