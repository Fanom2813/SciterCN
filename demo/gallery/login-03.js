import Page from "../components/blocks/login-03/page.js";

// A fixed frame, not the full viewport height: an on-screen viewport unit makes every window resize restyle the whole app.
export default [{ title: "login-03", render: () => <div class="h-[860px] w-[*] border rounded-lg overflow-hidden"><Page /></div> }];
