import ejs from "ejs";
import moment from "moment";
import { getToken } from "./getToken";

type StkPush = {
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResponseCode: string;
  ResponseDescription: string;
  CustomerMessage: string;
  ResultDesc: string;
};
const server = Bun.serve({
  port: 8000,
  routes: {
    "/": async (req) => {
      const html = await ejs.renderFile("./views/index.ejs", {
        title: "From BunJs",
      });
      return new Response(html, {
        status: 200,
        headers: {
          "Content-Type": "text/html",
        },
      });
    },

    "/pay": {
      POST: async (req) => {
        const formData = await req.formData();
        const price = formData.get("price");
        const timestamp = moment().utc().format("YYYYMMDDHHmmss");
        const BusinessShortCode = "174379";
        const Passkey = process.env.PASSKEY;
        const password = btoa(BusinessShortCode + Passkey + timestamp);

        const body = {
          BusinessShortCode: "174379",
          Password: password,
          Timestamp: timestamp,
          TransactionType: "CustomerPayBillOnline",
          Amount: price,
          PartyA: "254758262427",
          PartyB: "174379",
          PhoneNumber: "254758262427",
          CallBackURL: "https://8e83bb8c0876.ngrok-free.app/callback",
          AccountReference: "accountref",
          TransactionDesc: "txndesc",
        };

        const token = (await getToken()).access_token;
        const response = await fetch(
          "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
          {
            method: "POST",
            body: JSON.stringify(body),
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          },
        );

        const data = (await response.json()) as StkPush;

        return Response.redirect(`/status-page?chid=${data.CheckoutRequestID}`);
      },
    },

    "/callback": {
      POST: async (req) => {
        const body = await req.json();
        console.log(body);
        return Response.json(body);
      },
    },

    "/status-page": {
      GET: async (req) => {
        const html = await ejs.renderFile("./views/status.ejs");
        return new Response(html, {
          status: 200,
          headers: {
            "Content-Type": "text/html",
          },
        });
      },
    },

    "/status": {
      GET: async (req) => {
        const url = new URL(req.url);
        const chid = url.searchParams.get("chid");
        const timestamp = moment().utc().format("YYYYMMDDHHmmss");
        const BusinessShortCode = "174379";
        const Passkey = process.env.PASSKEY;
        const password = btoa(BusinessShortCode + Passkey + timestamp);
        const token = (await getToken()).access_token;
        const body = {
          BusinessShortCode: "174379",
          Password: password,
          Timestamp: timestamp,
          CheckoutRequestID: chid,
        };
        const response = await fetch(
          "https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query",
          {
            method: "POST",
            body: JSON.stringify(body),
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = (await response.json()) as StkPush;

        if (data.ResponseCode === "0") {
          return Response.json({
            message: data.ResultDesc,
            success: true,
          });

          console.log(data);
        }

        return Response.json({
          message: data.ResultDesc,
          success: false,
        });
      },
    },
  },

  fetch(req) {
    try {
      const url = new URL(req.url);
      const filePath = `./public${url.pathname}`;
      const file = Bun.file(filePath);
      return new Response(file);
    } catch (e) {
      return new Response("Not found", { status: 404 });
    }
  },
});

console.log("Server running on port: ", server.port);
