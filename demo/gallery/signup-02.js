import Page from "../components/blocks/signup-02/page.js";

// A fixed frame, not the full viewport height: an on-screen viewport unit makes every window resize restyle the whole app.
export default [{ title: "signup-02", render: () => <div class="h-[860px] w-[*] border rounded-lg overflow-hidden"><Page /></div> }];
