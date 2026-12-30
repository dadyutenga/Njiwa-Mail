import { swDns } from "./sw-dns";
import { swChat } from "./sw-chat";
import { swChatExtras } from "./sw-chat-extras";
import { swFollowups } from "./sw-followups";
import { swForms } from "./sw-forms";
import { swMembers } from "./sw-members";
import { swSetup } from "./sw-setup";
import { swTools } from "./sw-tools";
import { swReports } from "./sw-reports";
import { swAgent } from "./sw-agent";
// Kiswahili for the strings that predate the installation screens. Keys are the exact English text passed to phrase().
export const swExtra: Record<string, string> = {
  "Install this server's mail service first, from the Mail host page.":
    "Sakinisha huduma ya barua ya seva hii kwanza, kutoka ukurasa wa Seva ya barua.",
  "Plan, approve and install": "Panga, idhinisha na usakinishe",
  "Test the connection": "Jaribu muunganisho",
  Activate: "Washa",
  Later: "Baadaye",
  "Scan now": "Chunguza sasa",
  "Go to the installer": "Nenda kwenye kisakinishi",
  "Open Domains": "Fungua Vikoa",
  "Run connection test": "Jaribu muunganisho",
  "Connect the existing mail server": "Unganisha seva ya barua iliyopo",
  "Read-only: it finds mail servers, busy ports and certificates.":
    "Kusoma tu: hutafuta seva za barua, milango inayotumika na vyeti.",
  'Choose "Send from my VPS".': 'Chagua "Tuma kutoka VPS yangu".',
  "A mail server is already on this host. Connect it as an existing mail server; Njiwa-Mail never replaces it.":
    "Seva ya barua tayari ipo kwenye seva hii. Iunganishe kama seva ya barua iliyopo; Njiwa-Mail haiibadilishi kamwe.",
  "Plan, approve the exact digest, install.": "Panga, idhinisha digest hiyo hasa, sakinisha.",
  "Publish SPF, DKIM and DMARC for every sending domain, then check each domain.":
    "Chapisha SPF, DKIM na DMARC kwa kila kikoa cha kutuma, kisha ukague kila kikoa.",
  "Connect to the installed mail server.": "Unganisha na seva ya barua iliyosakinishwa.",
  "Send Live mail through this host.": "Tuma barua za Live kupitia seva hii.",
  "Commands to run on the host instead": "Amri za kuendesha kwenye seva badala yake",
  "Hostname for the commands": "Jina la seva kwa amri",
  "Enter the public mail hostname.": "Ingiza jina la umma la seva ya barua.",
  "Verify a sending domain in a project first.": "Thibitisha kikoa cha kutuma kwenye mradi kwanza.",
  "Prepare the host plan, review its digest, then apply it. The mail host creates the keys. When the host agent allows installing, this happens by itself.":
    "Andaa mpango wa seva, kagua digest yake, kisha uutekeleze. Seva ya barua inaunda funguo. Wakala wa seva akiruhusu kusakinisha, hili hufanyika lenyewe.",
  "Set up the mail server on this host, see what the installer did, whether delivery evidence is arriving, and the state of DKIM keys.":
    "Sanidi seva ya barua kwenye seva hii, ona kisakinishi kilichofanya, kama ushahidi wa uwasilishaji unafika, na hali ya funguo za DKIM.",
  "Run the host installer from the Mail host page: review the plan, approve it and install. The same page shows commands to copy if the host agent may not install.":
    "Endesha kisakinishi cha seva kutoka ukurasa wa Seva ya barua: kagua mpango, uidhinishe na usakinishe. Ukurasa huo pia unaonyesha amri za kunakili ikiwa wakala wa seva haruhusiwi kusakinisha.",
  "Open the Mail host page, plan again, approve and install. This renews the certificate and records it; mail keeps flowing during the change.":
    "Fungua ukurasa wa Seva ya barua, panga tena, idhinisha na usakinishe. Hii inahuisha cheti na kukirekodi; barua zinaendelea wakati wa mabadiliko.",
  "Open the Mail host page, plan again, approve and install to renew the certificate. Live mail stays queued until the new certificate is recorded.":
    "Fungua ukurasa wa Seva ya barua, panga tena, idhinisha na usakinishe ili kuhuisha cheti. Barua za Live zinabaki kwenye foleni hadi cheti kipya kirekodiwe.",
  "The host agent shows what it would change, and installs only after you approve that exact plan. It backs up first, rolls back on failure, and refuses a host that already runs a mail server.":
    "Wakala wa seva anaonyesha atakachobadilisha, na anasakinisha tu baada ya kuidhinisha mpango huo hasa. Anahifadhi nakala kwanza, anarudisha hali ya awali ikishindikana, na anakataa seva ambayo tayari ina seva ya barua.",
  "Public mail hostname": "Jina la umma la seva ya barua",
  "Leave empty to use MAIL_HOSTNAME.": "Acha tupu ili kutumia MAIL_HOSTNAME.",
  "Bounce domain": "Kikoa cha barua zinazorudi",
  "Leave empty to use the domain of BOUNCE_ADDRESS.":
    "Acha tupu ili kutumia kikoa cha BOUNCE_ADDRESS.",
  "Connect the mail server that is already here as an existing mail server. Njiwa-Mail never replaces it.":
    "Unganisha seva ya barua iliyopo kama seva ya barua iliyopo. Njiwa-Mail haiibadilishi kamwe.",
  "I reviewed the plan with digest": "Nimekagua mpango wenye digest",
  Installation: "Usakinishaji",
  Finished: "Imekamilika",
  "Publish these DKIM records, then check each domain on its page.":
    "Chapisha rekodi hizi za DKIM, kisha kagua kila kikoa kwenye ukurasa wake.",
  "Then run the connection test and activate.": "Kisha jaribu muunganisho na uwashe.",
  "Roll back the last installation": "Rudisha usakinishaji wa mwisho",
  "Type ROLL BACK to confirm": "Andika ROLL BACK kuthibitisha",
  "Digest of the plan you reviewed": "Digest ya mpango uliokagua",
  "Run the plan command, then enter its digest to get the apply command.":
    "Endesha amri ya mpango, kisha ingiza digest yake ili kupata amri ya kusakinisha.",
  "Use “Set up this mail host” above.": "Tumia “Sanidi seva hii ya barua” hapo juu.",
  "Campaigns & Audience": "Kampeni na Hadhira",
  Newsletters: "Majarida",
  "Send time changed.": "Muda wa kutuma umebadilishwa.",
  "New send time": "Muda mpya wa kutuma",
  Reschedule: "Panga upya",
  "Scheduled campaigns and newsletters": "Kampeni na majarida yaliyopangwa",
  "Sends at": "Itatumwa saa",
  "Write an issue, send yourself a test, then send or schedule it to a list. Every copy has an unsubscribe link.":
    "Andika toleo, jitumie jaribio, kisha litume au lipange kwa orodha. Kila nakala ina kiungo cha kujiondoa.",
  "New newsletter": "Jarida jipya",
  "No newsletters": "Hakuna majarida",
  "Create the first issue.": "Unda toleo la kwanza.",
  Opened: "Zilizofunguliwa",
  Clicked: "Zilizobofywa",
  Bounced: "Zilizorudi",
  Heading: "Kichwa",
  Image: "Picha",
  Button: "Kitufe",
  Divider: "Mstari",
  Footer: "Sehemu ya chini",
  "View delivery": "Tazama utumaji",
  "Preview text": "Maandishi ya hakikisho",
  "Shown next to the subject in many inboxes.": "Huonyeshwa kando ya mada kwenye visanduku vingi.",
  "Newsletters come from a sender on a verified sending domain.":
    "Majarida hutoka kwa mtumaji kwenye kikoa cha kutuma kilichothibitishwa.",
  "Choose a list or segment": "Chagua orodha au sehemu",
  "Track opens and clicks": "Fuatilia kufunguliwa na kubofywa",
  "Remove block": "Ondoa kipande",
  "Web address": "Anwani ya wavuti",
  "Image description": "Maelezo ya picha",
  "The unsubscribe link is added to every copy automatically and cannot be removed.":
    "Kiungo cha kujiondoa huongezwa kwenye kila nakala kiotomatiki na hakiwezi kuondolewa.",
  "Desktop width": "Upana wa kompyuta",
  "Phone width": "Upana wa simu",
  "Plain-text version": "Toleo la maandishi matupu",
  "Test sent to your address.": "Jaribio limetumwa kwa anwani yako.",
  "Send me a test": "Nitumie jaribio",
  "Send time (empty: now)": "Muda wa kutuma (tupu: sasa)",
  "Schedule this newsletter?": "Kupanga jarida hili?",
  "Send this newsletter now?": "Kutuma jarida hili sasa?",
  "It goes to real recipients (Live). Suppressed and unsubscribed contacts are left out.":
    "Linaenda kwa wapokeaji halisi (Live). Waliozuiwa na waliojiondoa wanaachwa.",
  "It is captured in the Sandbox. Suppressed and unsubscribed contacts are left out.":
    "Linanaswa kwenye Sandbox. Waliozuiwa na waliojiondoa wanaachwa.",
  "Delete this draft?": "Kufuta rasimu hii?",
  "The draft is removed. Nothing was sent.": "Rasimu inaondolewa. Hakuna kilichotumwa.",
  "Save the draft before testing or sending.": "Hifadhi rasimu kabla ya kujaribu au kutuma.",
  "Send a campaign to this list": "Tuma kampeni kwa orodha hii",
  "Campaigns and newsletters": "Kampeni na majarida",
  "Not included in any yet.": "Bado hajajumuishwa kwenye yoyote.",
  "Used by": "Inatumiwa na",
  "What sends as this address in this environment.":
    "Kinachotuma kwa anwani hii katika mazingira haya.",
  Transactional: "Miamala",
  "Marketing and newsletters": "Masoko na majarida",
  Support: "Msaada",
  "Needs DNS": "Inahitaji DNS",
  "Claimed elsewhere": "Inamilikiwa kwingine",
  "Domain not added": "Kikoa hakijaongezwa",
  "Live mail is blocked until the domain's DNS records are verified.":
    "Barua za Live zimezuiwa hadi rekodi za DNS za kikoa zithibitishwe.",
  "Live mail is blocked: another project holds this domain.":
    "Barua za Live zimezuiwa: mradi mwingine unamiliki kikoa hiki.",
  "Live mail is blocked: add the domain to this project and verify it.":
    "Barua za Live zimezuiwa: ongeza kikoa kwenye mradi huu na ukithibitishe.",
  "the addresses this environment may send from. Each purpose has its own default.":
    "anwani ambazo mazingira haya yanaweza kutuma nazo. Kila kusudi lina chaguomsingi lake.",
  "Reply-to": "Majibu yaende",
  "The address can send again.": "Anwani inaweza kutuma tena.",
  "Nothing can send from this address until it is enabled again. Its history is kept.":
    "Hakuna kinachoweza kutuma kutoka anwani hii hadi iwezeshwe tena. Historia yake inabaki.",
  "The address itself cannot change. Add another sender for a new address.":
    "Anwani yenyewe haiwezi kubadilishwa. Ongeza mtumaji mwingine kwa anwani mpya.",
  "Optional: where replies go, when a message names no reply-to itself.":
    "Hiari: majibu yanakokwenda, ujumbe usipotaja anwani ya majibu.",
  "Marketing senders can use a verified sending domain. A separate bulk domain is optional.":
    "Watumaji wa masoko wanaweza kutumia kikoa cha kutuma kilichothibitishwa. Kikoa tofauti cha barua nyingi si lazima.",
  Campaigns: "Kampeni",
  "This sender is in use. Choose a sender to take its place, or cancel.":
    "Mtumaji huyu anatumika. Chagua mtumaji wa kuchukua nafasi yake, au ghairi.",
  "Nothing uses this sender. Sent mail is kept.":
    "Hakuna kinachomtumia mtumaji huyu. Barua zilizotumwa zinabaki.",
  "Replace with": "Badilisha na",
  "Choose a sender": "Chagua mtumaji",
  "Delete sender": "Futa mtumaji",
  "Limit to senders": "Weka kikomo cha watumaji",
  "Choose none to let the key send from any sender of this environment.":
    "Usichague yoyote ili ufunguo utume kutoka kwa mtumaji yeyote wa mazingira haya.",
  "Senders of key": "Watumaji wa ufunguo",
  "A send from any other address is refused with sender_not_allowed.":
    "Kutuma kutoka anwani nyingine yoyote kunakataliwa kwa sender_not_allowed.",
  "Any sender": "Mtumaji yeyote",
  "Used when a send names no sender of its own.": "Hutumika pale utumaji usipotaja mtumaji wake.",
  "None: the request names the sender": "Hakuna: ombi linataja mtumaji",
  revoked: "zimebatilishwa",
  "Domain claims (released)": "Umiliki wa vikoa (unaachiliwa)",
  "Received messages": "Ujumbe uliopokelewa",
  Chats: "Mazungumzo",
  "Messages, 30 days": "Ujumbe, siku 30",
  "Delete permanently": "Futa kabisa",
  "Archive project": "Hifadhi mradi kwenye kumbukumbu",
  "Everything below is removed for good and its domain claims are released. The audit log keeps its history. This cannot be undone.":
    "Kila kitu hapa chini kinaondolewa kabisa na umiliki wa vikoa unaachiliwa. Kumbukumbu ya ukaguzi inabaki na historia yake. Hili haliwezi kutenduliwa.",
  "The project is hidden and cannot send or receive. You can restore it for 30 days; after that it and everything below are deleted for good.":
    "Mradi unafichwa na hauwezi kutuma wala kupokea. Unaweza kuurejesha ndani ya siku 30; baada ya hapo mradi na kila kitu hapa chini vinafutwa kabisa.",
  "Live messages still waiting to be sent": "Ujumbe wa Live unaosubiri kutumwa",
  "Let them go out or cancel them first.": "Acha utumwe au ughairi kwanza.",
  "Type the project name to confirm": "Andika jina la mradi kuthibitisha",
  "Rename project": "Badilisha jina la mradi",
  "The name is also the project's address in the dashboard. API keys, domains and mail stay with the project.":
    "Jina pia ni anwani ya mradi kwenye dashibodi. Funguo za API, vikoa na barua vinabaki na mradi.",
  "New name": "Jina jipya",
  Rename: "Badilisha jina",
  "Revoke all keys": "Batilisha funguo zote",
  "Every API key of this project stops working at once, in Live and Sandbox. This cannot be undone.":
    "Kila ufunguo wa API wa mradi huu unaacha kufanya kazi mara moja, katika Live na Sandbox. Hili haliwezi kutenduliwa.",
  "All keys revoked.": "Funguo zote zimebatilishwa.",
  "Archived projects": "Miradi iliyohifadhiwa",
  "Deleted for good on": "Inafutwa kabisa tarehe",
  "Project restored.": "Mradi umerejeshwa.",
  Organization: "Shirika",
  "Your account": "Akaunti yako",
  "Setup progress": "Maendeleo ya usanidi",
  "Welcome to Njiwa-Mail": "Karibu Njiwa-Mail",
  "This installation is new. You will name your organization and create the first account. It takes about two minutes, and nothing is sent to anyone.":
    "Usakinishaji huu ni mpya. Utalipa shirika lako jina na kufungua akaunti ya kwanza. Inachukua takriban dakika mbili, na hakuna kitu kinachotumwa kwa mtu yeyote.",
  "The name of your company or team. It appears in the dashboard and in the emails this installation sends to its own users.":
    "Jina la kampuni au timu yako. Linaonekana kwenye dashibodi na kwenye barua pepe ambazo usakinishaji huu huwatumia watumiaji wake.",
  "Name your organization": "Lipe shirika lako jina",
  "Organization name": "Jina la shirika",
  "Use at least 2 characters.": "Tumia angalau herufi 2.",
  "This is the first administrator. It can manage everything, including delivery settings and other users.":
    "Huyu ndiye msimamizi wa kwanza. Anaweza kusimamia kila kitu, pamoja na mipangilio ya utumaji na watumiaji wengine.",
  "Create your account": "Fungua akaunti yako",
  "Your name": "Jina lako",
  "Enter the setup token.": "Ingiza tokeni ya usanidi.",
  "Setup token": "Tokeni ya usanidi",
  "The value of SETUP_TOKEN in the server's .env file.":
    "Thamani ya SETUP_TOKEN kwenye faili ya .env ya seva.",
  "Set up two-step sign-in after the account is created (recommended)":
    "Weka uingiaji wa hatua mbili baada ya akaunti kufunguliwa (inapendekezwa)",
  "Too short: use at least 12 characters.": "Fupi mno: tumia angalau herufi 12.",
  "Fair. A longer password is stronger.": "Wastani. Nenosiri refu ni imara zaidi.",
  "Good password.": "Nenosiri zuri.",
  "Strong password.": "Nenosiri imara.",
  "Check the details. Go back to change anything.":
    "Kagua maelezo. Rudi nyuma kubadilisha chochote.",
  "Set up next": "Itawekwa baadaye kidogo",
  "Not now": "Si sasa",
  "Create account": "Fungua akaunti",
  "You are signed in. This setup is now closed for good.":
    "Umeingia. Usanidi huu sasa umefungwa kabisa.",
  "Your account is ready": "Akaunti yako iko tayari",
  "Project created": "Mradi umeundwa",
  "Continue to Getting started": "Endelea kwenye Kuanza",
  "Add your team": "Ongeza timu yako",
  "Add a user for each colleague, then give them a role in the project under Members.":
    "Ongeza mtumiaji kwa kila mwenzako, kisha mpe jukumu katika mradi chini ya Wanachama.",
  "A project holds one application's domains, senders, keys and messages. You can add your team after this.":
    "Mradi huhifadhi vikoa, watumaji, funguo na ujumbe wa programu moja. Unaweza kuongeza timu yako baada ya hapa.",
  "Skip for now": "Ruka kwa sasa",
  "Not enabled": "Haijawashwa",
  "Set COMPOSE_PROFILES=relay and RELAY_PUBLIC_HOST in .env, put fullchain.pem and privkey.pem in the relay-tls directory, then run: docker compose up -d":
    "Weka COMPOSE_PROFILES=relay na RELAY_PUBLIC_HOST kwenye .env, weka fullchain.pem na privkey.pem kwenye saraka ya relay-tls, kisha endesha: docker compose up -d",
  Starting: "Inaanza",
  "Wait a few seconds.": "Subiri sekunde chache.",
  "Use the test below to check the connection, sign-in and queueing.":
    "Tumia jaribio lililo hapa chini kukagua muunganisho, kuingia na kuweka kwenye foleni.",
  "Not reporting": "Haitoi taarifa",
  "The relay has not reported in for over a minute. Check docker compose logs relay, then run: docker compose --profile relay up -d relay":
    "Relay haijatoa taarifa kwa zaidi ya dakika moja. Kagua docker compose logs relay, kisha endesha: docker compose --profile relay up -d relay",
  "Fix the problem below. The relay retries by itself.":
    "Rekebisha tatizo lililo hapa chini. Relay hujaribu tena yenyewe.",
  "Send a test through the relay": "Tuma jaribio kupitia relay",
  "Signs in with a temporary API key and sends one Sandbox message from this project's default sender to itself. No external mail is sent.":
    "Huingia kwa API key ya muda na kutuma ujumbe mmoja wa Sandbox kutoka kwa mtumaji chaguomsingi wa mradi huu kwenda kwake mwenyewe. Hakuna barua inayotumwa nje.",
  "The relay test passed": "Jaribio la relay limefaulu",
  "The relay test failed": "Jaribio la relay limeshindwa",
  passed: "imefaulu",
  skipped: "imerukwa",
  "Connected to the relay": "Imeunganishwa na relay",
  "TLS certificate valid": "Cheti cha TLS ni halali",
  "Signed in with a temporary API key": "Imeingia kwa API key ya muda",
  "Message accepted and queued": "Ujumbe umekubaliwa na kuwekwa kwenye foleni",
  "This test connects from the Njiwa-Mail API to the relay. It does not prove that your application can reach the public host and port.":
    "Jaribio hili huunganisha kutoka API ya Njiwa-Mail hadi relay. Halithibitishi kwamba programu yako inaweza kufikia anwani na mlango wa umma.",
  "Certificate valid until": "Cheti ni halali hadi",
  "The host is the address you opened this page on. Set RELAY_PUBLIC_HOST if applications connect to another name.":
    "Anwani ni ile uliyotumia kufungua ukurasa huu. Weka RELAY_PUBLIC_HOST ikiwa programu zinaunganisha kwa jina lingine.",
  "“Running” means the relay reported in the last minute that it is listening with a certificate. It does not prove the port is reachable from your application's network. Mail it accepts is queued like any other message; delivery is shown in the message timeline.":
    "“Inafanya kazi” inamaanisha relay iliripoti katika dakika iliyopita kwamba inasikiliza ikiwa na cheti. Haithibitishi kwamba mlango unafikiwa kutoka mtandao wa programu yako. Barua inayoikubali huwekwa kwenye foleni kama ujumbe mwingine; uwasilishaji unaonyeshwa kwenye mfuatano wa ujumbe.",
  "Latest refusal by the mail server": "Kukataliwa kwa karibuni na seva ya barua",
  "The settings changed after this check.": "Mipangilio ilibadilishwa baada ya ukaguzi huu.",
  Changed: "Ilibadilishwa",
  "This check is old and no recent live mail confirms it.":
    "Ukaguzi huu ni wa zamani na hakuna barua halisi ya karibuni inayouthibitisha.",
  "Confirmed by live mail accepted by a recipient's mail server at":
    "Imethibitishwa na barua halisi iliyokubaliwa na seva ya barua ya mpokeaji saa",
  "Confirmed by live mail handed over at": "Imethibitishwa na barua halisi iliyokabidhiwa saa",
  "The automatic check never sends mail.": "Ukaguzi wa kiotomatiki hautumi barua kamwe.",
  "Send a test message": "Tuma ujumbe wa majaribio",
  "Run this on the mail host:": "Endesha hii kwenye seva ya barua:",
  "Refused by your mail server in the last 24 hours":
    "Zilizokataliwa na seva yako ya barua katika saa 24 zilizopita",
  Times: "Mara",
  "Check finished.": "Ukaguzi umekamilika.",
  "Some delivery checks need attention. Your mail server recently accepted live mail.":
    "Baadhi ya kaguzi za utumaji zinahitaji kushughulikiwa. Seva yako ya barua imekubali barua halisi hivi karibuni.",
  "Last handed over": "Ilikabidhiwa mwisho",
  "Refused by your mail server": "Imekataliwa na seva yako ya barua",
  "Your mail server answered": "Seva yako ya barua ilijibu",
  "Your mail server refused it. The reply is shown below.":
    "Seva yako ya barua iliikataa. Jibu lake linaonyeshwa hapa chini.",
  "The mail server refused the connection or is temporarily unavailable. Check that it is running and accepts this server.":
    "Seva ya barua ilikataa muunganisho au haipatikani kwa sasa. Hakikisha inafanya kazi na inaikubali seva hii.",
  "The mail server refused the username or password. Enter them again in the mail server settings, then run the connection test.":
    "Seva ya barua ilikataa jina la mtumiaji au nenosiri. Yaingize tena kwenye mipangilio ya seva ya barua, kisha jaribu muunganisho.",
  "The mail server will not relay for this login. Allow the account to send to outside addresses on the mail server.":
    "Seva ya barua haitapeleka barua kwa akaunti hii. Iruhusu akaunti kutuma kwa anwani za nje kwenye seva ya barua.",
  "The mail server refused the sender address. Allow this login to send as it, or use another sender.":
    "Seva ya barua ilikataa anwani ya mtumaji. Iruhusu akaunti hii kutuma kwa anwani hiyo, au tumia mtumaji mwingine.",
  "The mail server refused this recipient. Check the address. Other messages are not affected.":
    "Seva ya barua ilimkataa mpokeaji huyu. Kagua anwani. Ujumbe mwingine hauathiriki.",
  "The mail server refused the message under its spam or policy rules. Read the reply, then check SPF, DKIM, DMARC and the content.":
    "Seva ya barua ilikataa ujumbe kwa kanuni zake za barua taka au sera. Soma jibu, kisha kagua SPF, DKIM, DMARC na maudhui.",
  "The mail server is limiting how fast you send. Raise the limit on the server or send more slowly.":
    "Seva ya barua inazuia kasi ya utumaji wako. Ongeza kikomo kwenye seva au tuma polepole zaidi.",
  "The mail server refused it for now. Njiwa-Mail retries temporary refusals automatically.":
    "Seva ya barua imeikataa kwa sasa. Njiwa-Mail hujaribu tena kukataliwa kwa muda kiotomatiki.",
  "The mail server refused the message. Read the reply and check the server's log.":
    "Seva ya barua ilikataa ujumbe. Soma jibu na ukague kumbukumbu za seva.",
  "Every browser except this one is signed out and must sign in again.":
    "Kila kivinjari isipokuwa hiki kitatolewa na lazima kiingie tena.",
  "Sign out every other browser?": "Toa kila kivinjari kingine?",
  "Sign out other browsers": "Toa vivinjari vingine",
  "Sign out others": "Toa vingine",
  "Signed in": "Kiliingia",
  "Signed in now": "Kimeingia sasa",
  "This browser": "Kivinjari hiki",
  "Unknown browser": "Kivinjari kisichojulikana",
  ago: "zilizopita",
  d: "siku",
  h: "saa",
  min: "dak",
  "expires in": "kinaisha baada ya",
  "just now": "sasa hivi",
  "Clear search": "Futa utafutaji",
  Filters: "Vichujio",
  "Find by recipient address, e.g. name@example.com":
    "Tafuta kwa anwani ya mpokeaji, mfano jina@example.com",
  "Recipient and subject": "Mpokeaji na kichwa",
  "Refreshes every 15 seconds": "Husasishwa kila sekunde 15",
  to: "hadi",
  Queued: "Kwenye foleni",
  Retrying: "Inajaribu tena",
  Expired: "Muda umekwisha",
  Cancelled: "Imeghairiwa",
  "Back to home": "Rudi mwanzo",
  "Add provider": "Ongeza mtoa huduma",
  "Allowed email domains": "Vikoa vya barua pepe vinavyoruhusiwa",
  "Client id": "Kitambulisho cha mteja",
  "Client secret": "Siri ya mteja",
  "Create an account on first sign-in (never an operator; needs allowed domains)":
    "Unda akaunti anapoingia mara ya kwanza (kamwe si operator; inahitaji vikoa vinavyoruhusiwa)",
  "Edit provider": "Hariri mtoa huduma",
  "Issuer address": "Anwani ya mtoaji",
  "Leave empty to keep the saved one.": "Acha wazi kubaki na iliyohifadhiwa.",
  "Let people sign in with Google, Keycloak, authentik or any OpenID Connect provider. An account with an authenticator still enters its code.":
    "Waruhusu watu kuingia kwa Google, Keycloak, authentik au mtoa huduma yeyote wa OpenID Connect. Akaunti yenye authenticator bado inaingiza msimbo wake.",
  "Linked users": "Watumiaji walioungwa",
  "No providers yet": "Bado hakuna watoa huduma",
  "Add the provider people already use. They sign in with that account, then enter a second step if this installation requires one.":
    "Ongeza mtoa huduma ambao watu wanatumia tayari. Wanaingia kwa akaunti hiyo, kisha wanaingiza hatua ya pili ikiwa usakinishaji huu unahitaji.",
  "Nobody can sign in with it any more. Accounts stay; their link to the provider is removed.":
    "Hakuna anayeweza kuingia nao tena. Akaunti zinabaki; uhusiano wao na mtoa huduma unaondolewa.",
  "Provider deleted.": "Mtoa huduma amefutwa.",
  "Register this return address with the provider:": "Sajili anwani hii ya kurudi kwa mtoa huduma:",
  "Return address": "Anwani ya kurudi",
  "First sign-in": "Kuingia kwa mara ya kwanza",
  "Any existing account": "Akaunti yoyote iliyopo",
  "Creates an account": "Inaunda akaunti",
  "Existing accounts only": "Akaunti zilizopo tu",
  "Save provider": "Hifadhi mtoa huduma",
  "Separate with spaces or commas. Empty: any domain, for existing accounts only.":
    "Tenganisha kwa nafasi au koma. Tupu: kikoa chochote, kwa akaunti zilizopo tu.",
  "Shown on the sign-in button.": "Inaonekana kwenye kitufe cha kuingia.",
  "Sign in with": "Ingia kwa",
  "Single sign-on": "Kuingia kwa akaunti moja (SSO)",
  "This sign-in expired. Start again from the sign-in page. Request failed":
    "Kuingia huku kumeisha muda. Anza tena kutoka ukurasa wa kuingia. Request failed",
  "Your provider accepted you. Enter the code from your authenticator app, or a recovery code.":
    "Mtoa huduma wako amekukubali. Weka msimbo kutoka programu yako ya authenticator, au msimbo wa kurejesha.",
  or: "au",
  "The provider's sign-in was not accepted. Ask an operator if your account may use it. Request failed":
    "Kuingia kwa mtoa huduma hakukubaliwa. Muulize operator kama akaunti yako inaruhusiwa. Request failed",
  "Too many sign-in attempts. Try again in a few minutes. Request failed":
    "Majaribio mengi ya kuingia. Jaribu tena baada ya dakika chache. Request failed",
  "The provider is not available right now. Request failed":
    "Mtoa huduma hapatikani kwa sasa. Request failed",
  "Single sign-on is not set up completely on this server. Request failed":
    "Kuingia kwa SSO hakujakamilika kwenye seva hii. Request failed",
  "A plan is a set of limits. Putting a project on a plan copies its limits to the project; changing the plan updates its projects.":
    "Mpango ni seti ya mipaka. Kuweka mradi kwenye mpango kunanakili mipaka yake kwenye mradi; kubadilisha mpango kunasasisha miradi yake.",
  "Edit plan": "Hariri mpango",
  "Live messages this month": "Ujumbe wa Live mwezi huu",
  "New plan": "Mpango mpya",
  "No plan": "Hakuna mpango",
  "No plans yet": "Bado hakuna mipango",
  "Only a plan with no projects can be deleted.": "Mpango usio na miradi tu ndio unaweza kufutwa.",
  "Per month": "Kwa mwezi",
  "Plan assigned.": "Mpango umewekwa.",
  "Plan deleted.": "Mpango umefutwa.",
  "Plan for": "Mpango wa",
  "Save plan": "Hifadhi mpango",
  "Usage plans": "Mipango ya matumizi",
  "Usage this month": "Matumizi mwezi huu",
  "Messages per minute": "Ujumbe kwa dakika",
  "Messages per day": "Ujumbe kwa siku",
  "Per recipient per minute": "Kwa mpokeaji kwa dakika",
  "Per recipient per hour": "Kwa mpokeaji kwa saa",
  "Bulk recipients per campaign": "Wapokeaji wa bulk kwa kampeni",
  "Bulk messages per day": "Ujumbe wa bulk kwa siku",
  "Live messages per month (0 = unlimited)": "Ujumbe wa Live kwa mwezi (0 = bila kikomo)",
  "Contacts (0 = unlimited)": "Waasiliani (0 = bila kikomo)",
  "A message in every user's notifications. You can retract it afterwards.":
    "Ujumbe kwenye arifa za kila mtumiaji. Unaweza kuuondoa baadaye.",
  "A page here, such as /p/project/domains, or an https:// address.":
    "Ukurasa hapa, kama /p/project/domains, au anwani ya https://.",
  "Announcement sent.": "Tangazo limetumwa.",
  Announcements: "Matangazo",
  "It disappears from every user's notifications.": "Linaondoka kwenye arifa za kila mtumiaji.",
  "Link (optional)": "Kiungo (si lazima)",
  "Mark all read": "Weka zote kama zimesomwa",
  "Message (optional)": "Ujumbe (si lazima)",
  "Nothing new.": "Hakuna jipya.",
  "Read by": "Limesomwa na",
  Read: "Imesomwa",
  "Retract this announcement?": "Ondoa tangazo hili?",
  Retract: "Ondoa",
  "Retracted.": "Limeondolewa.",
  "Send to everyone": "Tuma kwa wote",
  Title: "Kichwa",
  failed: "imeshindwa",
  "hard bounces": "barua zilizorudi kabisa",
  retracted: "limeondolewa",
  submitted: "imewasilishwa",
  "Daily report": "Ripoti ya kila siku",
  Alert: "Tahadhari",
  "By mailbox provider": "Kwa mtoa huduma wa barua",
  Day: "Siku",
  "Download CSV": "Pakua CSV",
  "How long it took": "Ilichukua muda gani",
  "Last 30 days": "Siku 30 zilizopita",
  "Last 7 days": "Siku 7 zilizopita",
  "Last 90 days": "Siku 90 zilizopita",
  Median: "Wastani wa kati",
  "Messages measured": "Ujumbe uliopimwa",
  "No activity in this period": "Hakuna shughuli katika kipindi hiki",
  "Per day": "Kwa siku",
  Period: "Kipindi",
  Provider: "Mtoa huduma",
  "Remote accepted": "Umekubaliwa na seva ya mpokeaji",
  "Totals CSV": "CSV ya jumla",
  "Until the mail server accepted it": "Hadi seva ya barua iliukubali",
  "Until the recipient's server accepted it": "Hadi seva ya mpokeaji iliukubali",
  "no earlier data": "hakuna data ya awali",
  "this period compared with the one before it.":
    "kipindi hiki kikilinganishwa na kilichotangulia.",
  "vs previous period": "ukilinganisha na kipindi kilichopita",
  "Accepted by the mail server": "Umekubaliwa na seva ya barua",
  "Accepted by the recipient's server": "Umekubaliwa na seva ya mpokeaji",
  "A CSV with a header row, or a JSON array of objects. Check first: nothing is saved until you import.":
    "CSV yenye safu ya vichwa, au JSON yenye orodha ya vitu. Kagua kwanza: hakuna kinachohifadhiwa hadi uingize.",
  "Add condition": "Ongeza sharti",
  "Add contact": "Ongeza mwasiliani",
  "Add everyone to list": "Ongeza wote kwenye orodha",
  "Add only people who agreed to receive your marketing mail.":
    "Ongeza tu watu waliokubali kupokea barua zako za masoko.",
  "Add to list": "Ongeza kwenye orodha",
  "All conditions": "Masharti yote",
  "Any condition": "Sharti lolote",
  Attribute: "Sifa",
  "Attributes are for segments, such as a plan or a city. Do not store secrets in them.":
    "Sifa ni za kugawa makundi, kama mpango au mji. Usihifadhi siri ndani yake.",
  Attributes: "Sifa",
  "Audience:": "Walengwa:",
  "Audiences from rules, worked out again each time a campaign is created.":
    "Walengwa kutokana na kanuni, wanahesabiwa upya kila kampeni inapoundwa.",
  "Campaigns already created keep their recipients.":
    "Kampeni zilizokwisha undwa zinabaki na wapokeaji wao.",
  Check: "Kagua",
  "Choose a file": "Chagua faili",
  "Choose a list.": "Chagua orodha.",
  "Choose a segment.": "Chagua kundi.",
  Clicks: "Mibofyo",
  "Contact deleted.": "Mwasiliani amefutwa.",
  Contacts: "Waasiliani",
  "Count link clicks": "Hesabu mibofyo ya viungo",
  "Count opens (an estimate: some mail apps load images on their own)":
    "Hesabu ufunguzi (makadirio: baadhi ya programu za barua hupakia picha zenyewe)",
  "Create a list, then import contacts into it.":
    "Unda orodha, kisha ingiza waasiliani ndani yake.",
  "Delete this contact?": "Futa mwasiliani huyu?",
  Detect: "Tambua",
  "Email address": "Anwani ya barua pepe",
  "Email column": "Safu ya barua pepe",
  Field: "Sehemu",
  "Find by exact address": "Tafuta kwa anwani kamili",
  Find: "Tafuta",
  "First row:": "Safu ya kwanza:",
  Format: "Muundo",
  "Import a CSV or JSON file, add someone, or let your application add sign-ups with the API.":
    "Ingiza faili la CSV au JSON, ongeza mtu, au acha programu yako iongeze wanaojisajili kupitia API.",
  "Import contacts": "Ingiza waasiliani",
  Import: "Ingiza",
  "Last message:": "Ujumbe wa mwisho:",
  Link: "Kiungo",
  "List created.": "Orodha imeundwa.",
  "List deleted.": "Orodha imefutwa.",
  List: "Orodha",
  Lists: "Orodha",
  Match: "Linganisha",
  Members: "Wanachama",
  "Messages to this address": "Ujumbe kwa anwani hii",
  "Name column": "Safu ya jina",
  "New list": "Orodha mpya",
  "New segment": "Kundi jipya",
  Newsletter: "Jarida",
  "No contacts": "Hakuna waasiliani",
  "No matching contacts": "Hakuna waasiliani wanaolingana",
  "Nothing matches these filters. Clear them to see everyone.":
    "Hakuna kinacholingana na vichujio hivi. Vifute ili uone kila mtu.",
  "Import a file": "Ingiza faili",
  "CSV or JSON, with an email column.": "CSV au JSON, lenye safu ya barua pepe.",
  "Add one person": "Ongeza mtu mmoja",
  "Edit contact": "Hariri mwasiliani",
  "Delete contact": "Futa mwasiliani",
  "Change the name or address. Choosing a list adds them to it and leaves their other lists as they are.":
    "Badilisha jina au anwani. Kuchagua orodha kunamuongeza humo na kuacha orodha zake nyingine kama zilivyo.",
  "Type an address and put them on a list.": "Andika anwani na umuweke kwenye orodha.",
  "From your application": "Kutoka kwenye programu yako",
  "Sign-ups can be added with the API.": "Waliojisajili wanaweza kuongezwa kwa API.",
  "No lists": "Hakuna orodha",
  "Not on any list.": "Hayupo kwenye orodha yoyote.",
  "Only contacts who can receive marketing mail are included. Their name and attributes are the variables.":
    "Ni waasiliani wanaoweza kupokea barua za masoko tu wanaojumuishwa. Jina na sifa zao ndizo vigezo.",
  "Opens and clicks": "Ufunguzi na mibofyo",
  "Opens are an estimate: some mail apps load images on their own, others block them.":
    "Ufunguzi ni makadirio: baadhi ya programu za barua hupakia picha zenyewe, nyingine huzizuia.",
  "People who receive marketing mail. A bounce, a complaint or an unsubscribe is shown here and always respected.":
    "Watu wanaopokea barua za masoko. Barua iliyorudi, malalamiko au kujiondoa huonyeshwa hapa na huheshimiwa daima.",
  "Remove condition": "Ondoa sharti",
  "Resubscribe to all marketing mail": "Jiunge tena na barua zote za masoko",
  Resubscribe: "Jiunge tena",
  "Resubscribed.": "Amejiunga tena.",
  Row: "Safu",
  "Save segment": "Hifadhi kundi",
  "Saved segments": "Makundi yaliyohifadhiwa",
  "Segment deleted.": "Kundi limefutwa.",
  Segment: "Kundi",
  "Subscriber lists. Unsubscribing from a list's mail leaves that list only, unless the reader chooses all marketing mail.":
    "Orodha za wanaojiunga. Kujiondoa kwenye barua za orodha kunamtoa kwenye orodha hiyo tu, isipokuwa msomaji achague barua zote za masoko.",
  "The contacts stay; only the list and its memberships are deleted.":
    "Waasiliani wanabaki; ni orodha na uanachama wake tu vinavyofutwa.",
  "Their list memberships go too. Suppressions and unsubscribes stay.":
    "Uanachama wake wa orodha unaondoka pia. Vizuizi na kujiondoa vinabaki.",
  "Tracking (off by default)": "Ufuatiliaji (umezimwa kwa chaguo-msingi)",
  "Unique clicks": "Mibofyo ya kipekee",
  "Unique opens (estimate)": "Ufunguzi wa kipekee (makadirio)",
  Unsubscribed: "Wamejiondoa",
  "Update contacts that already exist": "Sasisha waasiliani waliopo tayari",
  added: "wameongezwa",
  "already there": "walikuwepo tayari",
  "can receive marketing mail now": "wanaweza kupokea barua za masoko sasa",
  "contacts match": "waasiliani wanalingana",
  list: "orodha",
  "not imported": "hawakuingizwa",
  rows: "safu",
  segment: "kundi",
  unsubscribed: "amejiondoa",
  updated: "wamesasishwa",
  Audience: "Walengwa",
  "The people you can mail, and the lists they belong to. A bounce, a complaint or an unsubscribe is shown here and always respected.":
    "Watu unaoweza kuwatumia barua, na orodha walizo. Barua iliyorudishwa, malalamiko au kujiondoa kunaonekana hapa na kinaheshimiwa daima.",
  "A named group of contacts. Unsubscribing from a list leaves that list only.":
    "Kundi lenye jina la anwani. Kujiondoa kwenye orodha kunaondoka kwenye orodha hiyo tu.",
  "Attributes are extra details, such as a plan or a city. Do not store secrets in them.":
    "Sifa ni maelezo ya ziada, kama mpango au mji. Usihifadhi siri humo.",
  "Paste or upload": "Bandika au pakia",
  "A list": "Orodha",
  "A segment": "Kundi",
  bounced: "barua zimerudi",
  complained: "amelalamika",
  status: "hali",
  domain: "kikoa",
  attribute: "sifa",
  created: "aliongezwa",
  eq: "ni sawa na",
  neq: "si sawa na",
  in: "yumo kwenye",
  "not in": "hayumo kwenye",
  contains: "ina",
  exists: "ipo",
  "not exists": "haipo",
  after: "baada ya",
  before: "kabla ya",
  "(no HTML part)": "(hakuna sehemu ya HTML)",
  "(no subject)": "(hakuna mada)",
  "(no text part)": "(hakuna sehemu ya maandishi)",
  "(tick “Relay all recipients”)": "(weka tiki kwenye “Relay all recipients”)",
  ", then publish the key as the DKIM record above.":
    ", kisha chapisha ufunguo kama rekodi ya DKIM iliyo juu.",
  "1 to 10000 per minute.": "1 hadi 10000 kwa dakika.",
  "12+ characters; share it privately.": "Herufi 12 au zaidi; mshirikishe kwa siri.",
  "6 digits from the app, or a recovery code such as ABCDE-FGHIJ.":
    "Tarakimu 6 kutoka kwenye programu, au msimbo wa kurejesha kama ABCDE-FGHIJ.",
  "A dedicated mailbox, for example njiwa@example.com. Not a personal or admin account.":
    "Kisanduku maalum cha barua, kwa mfano njiwa@example.com. Si akaunti ya kibinafsi au ya msimamizi.",
  "A domain is claimed when a project's ownership check passes.":
    "Kikoa hudaiwa pale ukaguzi wa umiliki wa mradi unapofaulu.",
  "A key is stored. Leave empty to keep it.":
    "Ufunguo umehifadhiwa. Acha wazi ili uendelee kutumia huo.",
  "A new key is created and shown once. The old key keeps working for 24 hours so you can switch over, then stops.":
    "Ufunguo mpya huundwa na kuonyeshwa mara moja tu. Ufunguo wa zamani unaendelea kufanya kazi kwa saa 24 ili ubadilishe, kisha huacha.",
  "A new message is queued with the same content. The first one ended without being accepted.":
    "Ujumbe mpya unawekwa kwenye foleni wenye maudhui yaleyale. Wa kwanza uliisha bila kukubaliwa.",
  "A number, usually 587 or 465.": "Nambari, kwa kawaida 587 au 465.",
  "A password is stored. Leave empty to keep it.":
    "Nenosiri limehifadhiwa. Acha wazi ili uendelee kutumia hilo.",
  "A plain-text version is generated automatically.":
    "Toleo la maandishi matupu huundwa kiotomatiki.",
  "A published DKIM record does not prove your mail is signed. Send a test to your own mailbox, open the original message (Show original / View source) and paste it here.":
    "Rekodi ya DKIM iliyochapishwa haithibitishi kuwa barua yako imetiwa saini. Tuma jaribio kwenye kisanduku chako, fungua ujumbe halisi (Show original / View source) na ubandike hapa.",
  "A reason is required.": "Sababu inahitajika.",
  "A received message carried a valid DKIM signature for this domain":
    "Ujumbe uliopokelewa ulikuwa na saini halali ya DKIM kwa kikoa hiki",
  "A subdomain such as notify.example.com keeps mail separate from your main domain.":
    "Kikoa kidogo kama notify.example.com hutenganisha barua na kikoa chako kikuu.",
  "API URL": "URL ya API",
  "API host": "Mwenyeji wa API",
  "API key": "Ufunguo wa API",
  "API quick start": "Mwanzo wa haraka wa API",
  "Above this project's limit of": "Juu ya kikomo cha mradi huu cha",
  Accepted: "Imekubaliwa",
  "Accepted by the mail server (submitted)": "Imekubaliwa na seva ya barua (imewasilishwa)",
  Acknowledge: "Tambua",
  Acknowledged: "Imetambuliwa",
  "Acknowledged.": "Imetambuliwa.",
  Action: "Kitendo",
  Active: "Inatumika",
  Actor: "Mhusika",
  Add: "Ongeza",
  "Add a domain first": "Ongeza kikoa kwanza",
  "Add a second step with an authenticator app (Google Authenticator, Aegis, 1Password, …).":
    "Ongeza hatua ya pili kwa programu ya uthibitisho (Google Authenticator, Aegis, 1Password, …).",
  "Add a sender first.": "Ongeza mtumaji kwanza.",
  "Add a verified sender first": "Ongeza mtumaji aliyethibitishwa kwanza",
  "Add a webhook endpoint first": "Ongeza endpoint ya webhook kwanza",
  "Add an SMTP profile": "Ongeza wasifu wa SMTP",
  "Add endpoint": "Ongeza endpoint",
  "Add profile": "Ongeza wasifu",
  "Add recipients.": "Ongeza wapokeaji.",
  "Add sender": "Ongeza mtumaji",
  "Add the address your mail comes from, such as hello@ or no-reply@.":
    "Ongeza anwani ambayo barua yako inatoka, kama hello@ au no-reply@.",
  "Add the domain you will send from. You will get the exact DNS records to publish.":
    "Ongeza kikoa utakachotumia kutuma. Utapata rekodi kamili za DNS za kuchapisha.",
  "Add this domain to Mailcow, create its DKIM key and (for receiving) the relay transport, through the Mailcow API.":
    "Ongeza kikoa hiki kwenye Mailcow, unda ufunguo wake wa DKIM na (kwa kupokea) usafirishaji wa relay, kupitia API ya Mailcow.",
  "Add user": "Ongeza mtumiaji",
  "Add variable": "Ongeza kigezo",
  Added: "Imeongezwa",
  "Added by": "Ameongeza",
  "Added by hand": "Imeongezwa kwa mkono",
  "Adding…": "Inaongeza…",
  "Address suppressed.": "Anwani imezuiwa.",
  "Addresses that receive mail into the Inbox.":
    "Anwani zinazopokea barua kwenye Sanduku la barua.",
  "Addresses this environment may send from. Compose and Bulk send preselect the default one.":
    "Anwani ambazo mazingira haya yanaweza kutuma kutoka. Compose na Bulk send huchagua ile chaguomsingi.",
  "Addresses this environment will not send to. Bulk unsubscribes affect announcements only.":
    "Anwani ambazo mazingira haya hayatatuma kwake. Kujiondoa kwenye Bulk kunaathiri matangazo pekee.",
  "All senders": "Watumaji wote",
  "All sources": "Vyanzo vyote",
  "All states": "Hali zote",
  "Allow the SMTP login to send as addresses on this domain, and have it sign them with DKIM. Publish the DKIM key your mail server gives you as the DKIM record above.":
    "Ruhusu kuingia kwa SMTP kutuma kama anwani za kikoa hiki, na kuzitia saini kwa DKIM. Chapisha ufunguo wa DKIM ambao seva yako ya barua inakupa kama rekodi ya DKIM iliyo juu.",
  "An address the login may send as; used by the sender check and test email.":
    "Anwani ambayo kuingia kunaweza kutuma kama; hutumika na ukaguzi wa mtumaji na barua pepe ya jaribio.",
  "An email address.": "Anwani ya barua pepe.",
  Announcement: "Tangazo",
  "Applications and Compose can no longer send from this address in this environment. Sent mail is kept.":
    "Programu na Compose haziwezi tena kutuma kutoka anwani hii kwenye mazingira haya. Barua zilizotumwa zinahifadhiwa.",
  "Applications of this project can no longer send. Queued mail stays queued.":
    "Programu za mradi huu haziwezi tena kutuma. Barua zilizo kwenye foleni zinabaki kwenye foleni.",
  "Applications send through the /v1 API with an API key of this project and environment.":
    "Programu hutuma kupitia API ya /v1 kwa ufunguo wa API wa mradi na mazingira haya.",
  "Applications using this key stop sending at once. This cannot be undone.":
    "Programu zinazotumia ufunguo huu zinaacha kutuma mara moja. Hili haliwezi kutenduliwa.",
  "Approved by": "Imeidhinishwa na",
  "Archived.": "Imehifadhiwa kwenye kumbukumbu.",
  "Asked not to be contacted": "Aliomba asiwasiliane naye",
  "At most 40 characters.": "Herufi 40 kwa juu.",
  "Attach files": "Ambatisha faili",
  "Attachments may total at most 5 MB.": "Viambatisho vinaweza kuwa jumla ya MB 5 kwa juu.",
  Automation: "Otomatiki",
  "Back to Domains": "Rudi kwenye Domains",
  "Block this sender?": "Kumzuia mtumaji huyu?",
  Blocked: "Imezuiwa",
  "Bounce address": "Anwani ya bounce",
  "Bounces and complaints": "Bounce na malalamiko",
  Breadcrumb: "Njia ya urambazaji",
  "Campaigns send from a sender on a verified sending domain. Each copy carries an unsubscribe link, and bulk mail is paced behind transactional mail.":
    "Kampeni hutoka kwa mtumaji kwenye kikoa cha kutuma kilichothibitishwa. Kila nakala huwa na kiungo cha kujiondoa, na barua nyingi hupewa kasi nyuma ya barua za miamala.",
  "Campaigns and newsletters send from a sender on a domain this project has already verified. Add that sender, then come back.":
    "Kampeni na majarida hutoka kwa mtumaji kwenye kikoa ambacho mradi huu tayari umekithibitisha. Ongeza mtumaji huyo, kisha rudi.",
  "Bulk mail waits behind transactional mail.": "Barua nyingi husubiri nyuma ya barua za miamala.",
  "Optional. A separate subdomain, such as news.example.com, keeps announcement mail apart from transactional mail.":
    "Si lazima. Kikoa kidogo tofauti, kama news.example.com, huweka barua za matangazo mbali na barua za miamala.",
  "Cancel this announcement?": "Kughairi tangazo hili?",
  "Cancel this message?": "Kughairi ujumbe huu?",
  "Cancel this scheduled message?": "Kughairi ujumbe huu ulioratibiwa?",
  "Cancelled.": "Imeghairiwa.",
  Captured: "Imenaswa",
  "Captured HTML (sandboxed)": "HTML iliyonaswa (kwenye sandbox)",
  "Catch-all: receive mail for every address on this domain not claimed by another mailbox":
    "Catch-all: pokea barua za kila anwani kwenye kikoa hiki ambazo hazijadaiwa na kisanduku kingine",
  Cause: "Sababu",
  "Changing mode can affect queued messages; it goes through a planned switch, not this page.":
    "Kubadilisha hali kunaweza kuathiri ujumbe ulio kwenye foleni; hufanyika kupitia mabadiliko yaliyopangwa, si ukurasa huu.",
  "Channel added.": "Chaneli imeongezwa.",
  "Check recipients": "Kagua wapokeaji",
  "Check signature": "Kagua saini",
  "Checking…": "Inakagua…",
  "Choose a message": "Chagua ujumbe",
  "Choose a sender.": "Chagua mtumaji.",
  "Choose a template.": "Chagua kiolezo.",
  "Choose at least one event.": "Chagua angalau tukio moja.",
  "Choose at least one permission.": "Chagua angalau ruhusa moja.",
  "Choose…": "Chagua…",
  "Claimed domains": "Vikoa vilivyodaiwa",
  Code: "Msimbo",
  "Common DNS providers": "Watoa huduma wa kawaida wa DNS",
  Complaint: "Malalamiko",
  "Complaints arrive when providers send feedback-loop reports to fbl@ on the bounce domain (see Mail server setup).":
    "Malalamiko huja watoa huduma wanapotuma ripoti za feedback-loop kwa fbl@ kwenye kikoa cha bounce (angalia usanidi wa Seva ya barua).",
  "Compose a test": "Tunga jaribio",
  "Configuration → ARC/DKIM keys → add a 2048-bit key for":
    "Configuration → ARC/DKIM keys → ongeza ufunguo wa biti 2048 kwa",
  "Configuration → Mail setup → Domains → Add domain:":
    "Configuration → Mail setup → Domains → Add domain:",
  "Configuration → Routing → Transport maps → add destination":
    "Configuration → Routing → Transport maps → ongeza lengo",
  "Configure the Mailcow API on the Mail server page":
    "Sanidi API ya Mailcow kwenye ukurasa wa Seva ya barua",
  "Connecting the mail server is done from the Mail server page inside the project; you can do it first.":
    "Kuunganisha seva ya barua hufanyika kutoka ukurasa wa Seva ya barua ndani ya mradi; unaweza kuanza nao.",
  "Connection test failed": "Jaribio la muunganisho limeshindwa",
  "Connection test passed": "Jaribio la muunganisho limefaulu",
  "Connection test recorded.": "Jaribio la muunganisho limerekodiwa.",
  Content: "Maudhui",
  "Create address": "Unda anwani",
  "Create an address such as help@ to receive replies and support mail.":
    "Unda anwani kama help@ kupokea majibu na barua za msaada.",
  "Create key": "Unda ufunguo",
  "Create one for each application that sends mail.":
    "Unda mmoja kwa kila programu inayotuma barua.",
  "Creating…": "Inaunda…",
  "DKIM public key": "Ufunguo wa umma wa DKIM",
  "DKIM selector": "Selector ya DKIM",
  "DKIM signer": "Kitia saini cha DKIM",
  "DNS records": "Rekodi za DNS",
  "Daily totals for": "Jumla za kila siku za",
  "Default sender set.": "Chaguomsingi la mtumaji limewekwa.",
  "Delete all stored data for": "Futa data yote iliyohifadhiwa ya",
  "Delete draft": "Futa rasimu",
  "Delete from queue": "Futa kutoka kwenye foleni",
  "Delete rule": "Futa kanuni",
  "Delete this domain?": "Kufuta kikoa hiki?",
  "Delete this endpoint?": "Kufuta endpoint hii?",
  "Delete this message from the mail queue?": "Kufuta ujumbe huu kutoka kwenye foleni ya barua?",
  "Delete this message?": "Kufuta ujumbe huu?",
  "Deleted from the mail queue.": "Imefutwa kwenye foleni ya barua.",
  "Deleted.": "Imefutwa.",
  Deliveries: "Uwasilishaji",
  "Delivery queued again.": "Uwasilishaji umewekwa kwenye foleni tena.",
  "Delivery settings changed since the last check, so these are the records needed now. Publish any that changed, then run Check now.":
    "Mipangilio ya utumaji ilibadilika tangu ukaguzi wa mwisho, kwa hiyo hizi ni rekodi zinazohitajika sasa. Chapisha zilizobadilika, kisha endesha Check now.",
  Details: "Maelezo",
  Diagnostic: "Uchunguzi",
  Disable: "Zima",
  "Disabled.": "Imezimwa.",
  "Display name (optional)": "Jina la kuonyesha (si lazima)",
  "Disposable addresses for testing sign-up and password-reset flows. The address and its mail are deleted when it expires.":
    "Anwani za kutupwa za kujaribu usajili na mtiririko wa kuweka upya nenosiri. Anwani na barua zake hufutwa inapoisha muda.",
  "Domain deleted.": "Kikoa kimefutwa.",
  "Domain ownership": "Umiliki wa kikoa",
  "Domains this project sends from or receives on.":
    "Vikoa ambavyo mradi huu hutuma kutoka au hupokea juu yake.",
  Done: "Imekamilika",
  "Draft saved.": "Rasimu imehifadhiwa.",
  "Each project has its own domains, senders, keys and mail, in a Sandbox and a Live environment.":
    "Kila mradi una vikoa, watumaji, funguo na barua zake, kwenye mazingira ya Sandbox na Live.",
  "Each sending domain belongs to one project in this installation: the first whose ownership check passed. Other projects cannot send from it until an operator transfers it.":
    "Kila kikoa cha kutuma ni cha mradi mmoja katika usakinishaji huu: wa kwanza ambao ukaguzi wake wa umiliki ulifaulu. Miradi mingine haiwezi kutuma kutoka huko hadi mwendeshaji akihamishe.",
  Edit: "Hariri",
  "Edit rule": "Hariri kanuni",
  Enable: "Washa",
  "Enabled.": "Imewashwa.",
  Encryption: "Usimbaji fiche",
  "Endpoint URL": "URL ya endpoint",
  "Endpoint added.": "Endpoint imeongezwa.",
  "Endpoint deleted.": "Endpoint imefutwa.",
  "Enter a domain such as notify.example.com": "Weka kikoa kama notify.example.com",
  "Enter a subject.": "Weka mada.",
  "Enter an email address.": "Weka anwani ya barua pepe.",
  "Enter one email address.": "Weka anwani moja ya barua pepe.",
  "Enter the part before @.": "Weka sehemu iliyo kabla ya @.",
  Environments: "Mazingira",
  Event: "Tukio",
  Events: "Matukio",
  "Every change made by a person or an API key.":
    "Kila badiliko lililofanywa na mtu au ufunguo wa API.",
  "Every message of this project and environment, from every source. Metadata only.":
    "Kila ujumbe wa mradi na mazingira haya, kutoka kila chanzo. Metadata pekee.",
  "Every new key is published. You can now activate the rotation on the mail host (see Rotating DKIM keys in Operations).":
    "Kila ufunguo mpya umechapishwa. Sasa unaweza kuwasha mzunguko huo kwenye seva ya barua (angalia Rotating DKIM keys katika Operations).",
  "Every project's ownership proof for it is reset: the new owner must check its DNS again, and the previous owner's senders stop being verified at once.":
    "Uthibitisho wa umiliki wa kila mradi kwa kikoa hiki unawekwa upya: mmiliki mpya lazima akague DNS yake tena, na watumaji wa mmiliki wa awali wanaacha kuthibitishwa mara moja.",
  "Everything the mail server accepted has been handed on.":
    "Kila kitu ambacho seva ya barua ilikubali kimekabidhiwa mbele.",
  Evidence: "Ushahidi",
  "Evidence comes from the mail server log (njiwa-mail mta-log) and from bounce reports. Silence only means nothing arrived: with no mail sent there are no events.":
    "Ushahidi hutoka kwenye kumbukumbu za seva ya barua (njiwa-mail mta-log) na kwenye ripoti za bounce. Ukimya unamaanisha tu hakuna kilichofika: bila barua zilizotumwa hakuna matukio.",
  "Evidence shows what servers reported. No server can confirm that a message reached the inbox.":
    "Ushahidi unaonyesha kile seva ziliripoti. Hakuna seva inayoweza kuthibitisha kuwa ujumbe ulifika kwenye sanduku la barua.",
  "Exactly one profile sends Live mail. Switching is planned: pending mail is reviewed first, and messages with an unknown outcome are never moved.":
    "Wasifu mmoja tu hutuma barua za Live. Kubadilisha hupangwa: barua zinazosubiri hukaguliwa kwanza, na ujumbe usio na matokeo yanayojulikana haujawahi kuhamishwa.",
  Expires: "Inaisha",
  Export: "Pakua",
  "Export or delete one recipient's stored data in":
    "Pakua au futa data iliyohifadhiwa ya mpokeaji mmoja ndani ya",
  "Failed deliveries": "Uwasilishaji ulioshindwa",
  Filter: "Chuja",
  "Filtered by": "Imechujwa kwa",
  "Find the message in the mail server log first. This records what happened; it does not send again.":
    "Tafuta ujumbe kwenye kumbukumbu za seva ya barua kwanza. Hii inarekodi kilichotokea; haitumi tena.",
  "For example: auto-reply to mail at help@ with a “we received your message” template.":
    "Kwa mfano: jibu la kiotomatiki kwa barua za help@ lenye kiolezo cha “tumepokea ujumbe wako”.",
  "For receiving, have your mail server relay this domain's mail to the Njiwa-Mail inbound listener.":
    "Kwa kupokea, mwambie seva yako ya barua isafirishe barua za kikoa hiki kwenda kwa inbound listener ya Njiwa-Mail.",
  Found: "Kilichopatikana",
  "From announcement": "Kutoka kwenye tangazo",
  "From date": "Kuanzia tarehe",
  "Generic works with any SMTP server. Mailcow only adds optional helpers; it is never required to send.":
    "Generic hufanya kazi na seva yoyote ya SMTP. Mailcow huongeza tu visaidizi vya hiari; haihitajiki kamwe kutuma.",
  "Give a reason.": "Toa sababu.",
  "Give it a name.": "Ipe jina.",
  "Go to Sender addresses →": "Nenda kwenye Sender addresses →",
  "HTML body": "Mwili wa HTML",
  "HTML preview": "Hakikisho la HTML",
  "Handed over in 24 hours": "Zilizokabidhiwa ndani ya saa 24",
  "Hard bounce": "Hard bounce",
  "Hard bounces": "Hard bounce",
  "Hard bounces and complaints are added automatically.":
    "Hard bounce na malalamiko huongezwa kiotomatiki.",
  "Has an attachment": "Ina kiambatisho",
  "Held.": "Imeshikiliwa.",
  "Help with this record": "Msaada kuhusu rekodi hii",
  Hide: "Ficha",
  "Hide headers": "Ficha vichwa",
  Host: "Mwenyeji",
  "How this installation hands mail to the internet, and whether it is ready. These settings apply to every project.":
    "Jinsi usakinishaji huu unavyokabidhi barua kwenye intaneti, na kama uko tayari. Mipangilio hii inatumika kwa kila mradi.",
  "How to publish these": "Jinsi ya kuchapisha hizi",
  "In 30 days": "Ndani ya siku 30",
  "In 90 days": "Ndani ya siku 90",
  "In Live only a published version can be tested, and only to an address on this environment's approved list.":
    "Kwenye Live, toleo lililochapishwa pekee linaweza kujaribiwa, na kwa anwani iliyo kwenye orodha iliyoidhinishwa ya mazingira haya tu.",
  "In Sandbox the test is captured, never delivered; drafts can be tested.":
    "Kwenye Sandbox jaribio hunaswa, halitumwi kamwe; rasimu zinaweza kujaribiwa.",
  "In one year": "Ndani ya mwaka mmoja",
  "In the queue": "Kwenye foleni",
  "In your authenticator app add an account with this key (time based):":
    "Kwenye programu yako ya uthibitisho ongeza akaunti kwa ufunguo huu (kulingana na muda):",
  "Inbound domain": "Kikoa cha inbound",
  "Inbound listener address": "Anwani ya inbound listener",
  "Inbound listener reachable": "Inbound listener inafikika",
  "Insert variables as {{.name}}.": "Weka vigezo kama {{.name}}.",
  "It is hidden and its stored passwords are deleted. Messages already sent through it keep their history.":
    "Imefichwa na nywila zake zilizohifadhiwa zinafutwa. Ujumbe uliokwisha tumwa kupitia hiyo unabaki na historia yake.",
  "It is used by": "Inatumiwa na",
  "It will never be delivered. Njiwa-Mail keeps the message record and notes the deletion on its timeline. This cannot be undone.":
    "Haitatumwa kamwe. Njiwa-Mail inahifadhi rekodi ya ujumbe na kuandika ufutaji kwenye ratiba yake. Hili haliwezi kutenduliwa.",
  "It will not be sent to": "Haitatumwa kwa",
  "It will not be sent. This cannot be undone.": "Haitatumwa. Hili haliwezi kutenduliwa.",
  "Its DNS check history stays; live sending from it stops.":
    "Historia ya ukaguzi wake wa DNS inabaki; utumaji wa moja kwa moja kutoka kwake unaacha.",
  Key: "Ufunguo",
  "Key revoked.": "Ufunguo umebatilishwa.",
  "Key rotated.": "Ufunguo umebadilishwa.",
  "Key saved. Run Check now to compare it with DNS.":
    "Ufunguo umehifadhiwa. Endesha Check now kuulinganisha na DNS.",
  "Keys for applications to send from this project's":
    "Funguo za programu kutuma kutoka kwenye mradi huu",
  Language: "Lugha",
  "Last bounce report": "Ripoti ya mwisho ya bounce",
  "Last handed to the mail server": "Ilikabidhiwa mwisho kwa seva ya barua",
  "Last inbound message": "Ujumbe wa mwisho uliopokelewa",
  "Last received": "Ilipokelewa mwisho",
  "Last response": "Jibu la mwisho",
  "Last sign-in": "Kuingia kwa mwisho",
  "Leave empty to keep the stored password":
    "Acha wazi ili uendelee kutumia nenosiri lililohifadhiwa",
  "Letters, digits, dashes or underscores. Used in links.":
    "Herufi, tarakimu, vistari au mistari chini. Hutumika kwenye viungo.",
  Lifetime: "Muda wa kuishi",
  Limits: "Vikomo",
  "Links (url type) must start with one of this environment's approved origins.":
    "Viungo (aina ya url) lazima vianze na mojawapo ya asili zilizoidhinishwa za mazingira haya.",
  "Live mail in this project.": "Barua za Live katika mradi huu.",
  "Live mail will go out through this profile from now on. The current profile is kept, and you can switch back the same way.":
    "Barua za Live zitatoka kupitia wasifu huu kuanzia sasa. Wasifu wa sasa unahifadhiwa, na unaweza kurudi kwa njia hiyohiyo.",
  "Live: the message goes to real recipients.": "Live: ujumbe huenda kwa wapokeaji halisi.",
  "Lowercase letters, digits and dashes.": "Herufi ndogo, tarakimu na vistari.",
  "Mail can only be sent from an address on a verified domain of this project.":
    "Barua inaweza kutumwa tu kutoka anwani iliyo kwenye kikoa kilichothibitishwa cha mradi huu.",
  "Mail delivery profiles": "Wasifu wa utumaji barua",
  "Mail delivery switched.": "Utumaji wa barua umebadilishwa.",
  "Mail from": "Barua kutoka",
  "Mail leaves with a bounce address on this domain so SPF aligns with your From domain for DMARC. Leave it empty to use the installation's bounce domain, which works when it shares your organisation's domain. It must be this domain or a subdomain, for example":
    "Barua hutoka na anwani ya bounce kwenye kikoa hiki ili SPF ilingane na kikoa chako cha From kwa DMARC. Acha wazi kutumia kikoa cha bounce cha usakinishaji, kinachofaa kikiwa na kikoa kimoja cha shirika lako. Lazima kiwe kikoa hiki au kikoa kidogo chake, kwa mfano",
  "Mail received by this project's mailboxes.": "Barua zilizopokelewa na visanduku vya mradi huu.",
  "Mail sent in the Sandbox environment is captured here instead of being delivered. Captures expire after a day.":
    "Barua zilizotumwa kwenye mazingira ya Sandbox hunaswa hapa badala ya kuwasilishwa. Zilizonaswa huisha baada ya siku moja.",
  "Mail server reply": "Jibu la seva ya barua",
  "Mail server settings saved. Run the connection test.":
    "Mipangilio ya seva ya barua imehifadhiwa. Endesha jaribio la muunganisho.",
  "Mail server →": "Seva ya barua →",
  "Mail to this address appears in the Inbox.":
    "Barua kwa anwani hii huonekana kwenye Sanduku la barua.",
  "Mail to this address will be sent again. Only do this if the reason no longer applies.":
    "Barua kwa anwani hii zitatumwa tena. Fanya hivi tu kama sababu haipo tena.",
  "Mail was handed over but no log evidence arrived. If this persists, check that njiwa-mail-mta-log is running.":
    "Barua ilikabidhiwa lakini hakuna ushahidi wa kumbukumbu uliofika. Hali ikiendelea, hakikisha njiwa-mail-mta-log inafanya kazi.",
  "Mailbox deleted.": "Kisanduku kimefutwa.",
  Mailcow: "Mailcow",
  "Mailcow API (optional)": "API ya Mailcow (hiari)",
  "Mailcow API reachable": "API ya Mailcow inafikika",
  "Mailcow operator steps (docs/MAILCOW_SETUP.md)":
    "Hatua za mwendeshaji wa Mailcow (docs/MAILCOW_SETUP.md)",
  "Main navigation": "Urambazaji mkuu",
  "Make an installation operator:": "Mfanye mwendeshaji wa usakinishaji:",
  "Make default": "Fanya chaguomsingi",
  Manage: "Simamia",
  "Marked as unread.": "Imewekwa alama kuwa haijasomwa.",
  "Matched exactly; addresses are stored only as a keyed hash.":
    "Imelinganishwa kikamilifu; anwani huhifadhiwa kama hash yenye ufunguo tu.",
  "Message HTML (sandboxed)": "HTML ya ujumbe (kwenye sandbox)",
  "Message ID or full recipient address, domains, senders, templates, API keys, mailboxes and pages.":
    "Kitambulisho cha ujumbe au anwani kamili ya mpokeaji, vikoa, watumaji, violezo, funguo za API, visanduku vya barua na kurasa.",
  "Search pages, messages, and records": "Tafuta kurasa, ujumbe, na rekodi",
  "Search covers": "Utafutaji unashughulikia",
  Pages: "Kurasa",
  "Type at least two characters to search records. A page name can be shorter.":
    "Andika angalau herufi mbili kutafuta rekodi. Jina la ukurasa linaweza kuwa fupi.",
  "Searching…": "Inatafuta…",
  "Search a page by name, or a message, domain, sender, template, key, or mailbox.":
    "Tafuta ukurasa kwa jina, au ujumbe, kikoa, mtumaji, kiolezo, ufunguo, au kisanduku.",
  "Arrow keys move. Enter opens.": "Mishale inasogeza. Enter inafungua.",
  "Message deleted.": "Ujumbe umefutwa.",
  "Message details": "Maelezo ya ujumbe",
  "Message metadata, delivery evidence, bounces, suppressions, captures and inbound mail (with its attachment files) for this recipient in this project and environment are removed. This cannot be undone.":
    "Metadata ya ujumbe, ushahidi wa utumaji, bounce, suppressions, captures na barua zinazoingia (pamoja na faili zake za viambatisho) za mpokeaji huyu katika mradi na mazingira haya zinaondolewa. Hili haliwezi kutenduliwa.",
  "Message states: queued, scheduled, submitting, submitted, retry_wait, failed, unknown, expired, captured (sandbox), cancelled. There is no “delivered” state.":
    "Hali za ujumbe: queued, scheduled, submitting, submitted, retry_wait, failed, unknown, expired, captured (sandbox), cancelled. Hakuna hali ya “delivered”.",
  "Messages by state": "Ujumbe kwa hali",
  "Messages sent from this project. States are the backend's own: “submitted” means the mail server accepted it.":
    "Ujumbe uliotumwa kutoka mradi huu. Hali ni za backend yenyewe: “submitted” inamaanisha seva ya barua ilikubali.",
  "Messages sent with it": "Ujumbe uliotumwa nao",
  "Messages waiting for their send time. Send one now or cancel it.":
    "Ujumbe unaosubiri muda wao wa kutumwa. Tuma mmoja sasa au ughairi.",
  "Messages your mail server has accepted but not yet handed to the recipient's server. Addresses are hidden here.":
    "Ujumbe ambao seva yako ya barua imekubali lakini haijakabidhi bado kwa seva ya mpokeaji. Anwani zimefichwa hapa.",
  Method: "Njia",
  "Missing sample values:": "Thamani za mfano zinazokosekana:",
  Mode: "Hali",
  "Move down": "Sogeza chini",
  "Move up": "Sogeza juu",
  "Moved to Inbox.": "Imehamishiwa kwenye Sanduku la barua.",
  "Must start with https://": "Lazima ianze na https://",
  Name: "Jina",
  "Name (internal)": "Jina (la ndani)",
  "Needs attention": "Inahitaji uangalizi",
  "Needs review": "Inahitaji ukaguzi",
  Never: "Kamwe",
  "New rules start switched off. Test one against a recent message before turning it on.":
    "Kanuni mpya huanza zikiwa zimezimwa. Zijaribu kwa ujumbe wa karibuni kabla ya kuziwasha.",
  "New signing secret": "Siri mpya ya kusaini",
  "Njiwa-Mail calls these HTTPS endpoints when something happens to your mail. Each call is signed.":
    "Njiwa-Mail huita endpoints hizi za HTTPS kitu kinapotokea kwa barua yako. Kila simu imesainiwa.",
  "Njiwa-Mail cannot see the server it hands mail to. Enter what your mail server's operator documents, so SPF and DKIM are checked against the real values. These do not change the connection settings.":
    "Njiwa-Mail haioni seva inayokabidhiwa barua. Weka kile mwendeshaji wa seva yako ya barua anachoandika kwenye nyaraka, ili SPF na DKIM zikaguliwe dhidi ya thamani halisi. Hizi hazibadilishi mipangilio ya muunganisho.",
  "Njiwa-Mail checks DNS. Your mail server must also be set up for this domain:":
    "Njiwa-Mail hukagua DNS. Seva yako ya barua lazima pia iwekwe kwa kikoa hiki:",
  "No activity recorded yet": "Hakuna shughuli iliyorekodiwa bado",
  "No bulk unsubscribes": "Hakuna kujiondoa kwa barua nyingi",
  "No captured mail": "Hakuna barua zilizonaswa",
  "No channels: alerts are only shown here.": "Hakuna chaneli: tahadhari huonyeshwa hapa tu.",
  "No deliveries": "Hakuna uwasilishaji",
  "No domain matches": "Hakuna kikoa kinachofanana",
  "No domains are claimed yet": "Hakuna vikoa vilivyodaiwa bado",
  "No drafts. Drafts are saved automatically while you write.":
    "Hakuna rasimu. Rasimu huhifadhiwa kiotomatiki unapoandika.",
  "No mailbox yet.": "Hakuna kisanduku bado.",
  "No messages from this domain in this environment.":
    "Hakuna ujumbe kutoka kikoa hiki kwenye mazingira haya.",
  "No messages match": "Hakuna ujumbe unaolingana",
  "No more events are sent to it. Pending deliveries are dropped.":
    "Hakuna matukio zaidi yanayotumwa kwake. Uwasilishaji unaosubiri unaondolewa.",
  "No open alerts": "Hakuna tahadhari zilizo wazi",
  "No other project has added it": "Hakuna mradi mwingine uliokiongeza",
  "No projects yet": "Hakuna miradi bado",
  "No users yet": "Hakuna watumiaji bado",
  "No receiving domain yet. Add a domain with purpose “Receiving” and verify it, or set INBOUND_DOMAIN on the server.":
    "Hakuna kikoa cha kupokea bado. Ongeza kikoa chenye madhumuni “Receiving” na ukithibitishe, au weka INBOUND_DOMAIN kwenye seva.",
  "No recent mail": "Hakuna barua za karibuni",
  "No runs yet.": "Hakuna matumizi bado.",
  "No verified sender": "Hakuna mtumaji aliyethibitishwa",
  "No sender on this domain yet.": "Hakuna mtumaji kwenye kikoa hiki bado.",
  "No suppressed addresses": "Hakuna anwani zilizozuiwa",
  "No template — write the message": "Hakuna kiolezo — andika ujumbe",
  "No verified sender address yet": "Hakuna anwani ya mtumaji iliyothibitishwa bado",
  "No webhook endpoints": "Hakuna endpoints za webhook",
  "No webhook events for this message.": "Hakuna matukio ya webhook kwa ujumbe huu.",
  "No worker, scheduler or inbound process has reported in the last hour.":
    "Hakuna mchakato wa worker, scheduler au inbound ulioripoti katika saa iliyopita.",
  "None recorded.": "Hakuna kilichorekodiwa.",
  "Not accepted (failed)": "Haukukubaliwa (umeshindwa)",
  "Not an email address:": "Si anwani ya barua pepe:",
  "Not chosen": "Haijachaguliwa",
  "Not passing": "Haifaulu",
  "Not proven yet": "Bado haijathibitishwa",
  "Not verified": "Haijathibitishwa",
  "Note recorded:": "Dokezo lililorekodiwa:",
  "Nothing found in this project and environment.":
    "Hakuna kilichopatikana katika mradi na mazingira haya.",
  "Nothing is sent or changed; the result is recorded as a test run.":
    "Hakuna kinachotumwa au kubadilishwa; matokeo yanarekodiwa kama jaribio.",
  "Nothing is sent until you press Start on the next page.":
    "Hakuna kinachotumwa hadi ubonyeze Start kwenye ukurasa unaofuata.",
  "Nothing matches these filters.": "Hakuna kinacholingana na vichujio hivi.",
  "Nothing recorded": "Hakuna kilichorekodiwa",
  "November service update": "Taarifa ya huduma ya Novemba",
  "Only open alerts": "Tahadhari zilizo wazi pekee",
  "Only verified sending domains of this project are listed.":
    "Vikoa vilivyothibitishwa vya kutuma vya mradi huu pekee ndivyo vimeorodheshwa.",
  "Open Dashboard →": "Fungua Dashboard →",
  "Open Unknown": "Fungua Unknown",
  "Open in an authenticator app on this device":
    "Fungua kwenye programu ya uthibitisho ya kifaa hiki",
  Operations: "Uendeshaji",
  "Order saved.": "Mpangilio umehifadhiwa.",
  "Outbound (SMTP submission)": "Inayotoka (uwasilishaji wa SMTP)",
  "Outbound connection": "Muunganisho unaotoka",
  "Outbound settings": "Mipangilio ya kutuma",
  "Owned by": "Inamilikiwa na",
  "Ownership changed. The new owner must run Check now on the domain.":
    "Umiliki umebadilika. Mmiliki mpya lazima aendeshe Check now kwenye kikoa.",
  Passed: "Imefaulu",
  "Paste addresses, or a CSV with an “email” column":
    "Bandika anwani, au CSV yenye safu ya “email”",
  "Paste the DKIM public key your mail server signs this domain with (its value starts with v=DKIM1). The DKIM check then compares the published record with it. Selector:":
    "Bandika ufunguo wa umma wa DKIM ambao seva yako ya barua hutumia kusaini kikoa hiki (thamani yake huanza na v=DKIM1). Ukaguzi wa DKIM kisha hulinganisha rekodi iliyochapishwa nao. Selector:",
  Path: "Njia",
  "Paused.": "Imesitishwa.",
  "Paused:": "Imesitishwa:",
  "People who can sign in. Installation operators also manage delivery infrastructure, domain ownership, users and settings.":
    "Watu wanaoweza kuingia. Waendeshaji wa usakinishaji pia husimamia miundombinu ya utumaji, umiliki wa vikoa, watumiaji na mipangilio.",
  Permissions: "Ruhusa",
  "Plain-text body": "Mwili wa maandishi matupu",
  Plan: "Mpango",
  "Policy bounces": "Policy bounces",
  Port: "Port",
  Postfix: "Postfix",
  Preview: "Hakikisho",
  Priority: "Kipaumbele",
  "Problems that need an operator: policy bounces, paused announcements, disabled webhooks, failing checks.":
    "Matatizo yanayohitaji mwendeshaji: policy bounces, matangazo yaliyositishwa, webhooks zilizozimwa, ukaguzi unaoshindwa.",
  Processes: "Michakato",
  "Profile added. Run its connection test before switching to it.":
    "Wasifu umeongezwa. Endesha jaribio lake la muunganisho kabla ya kubadilisha kwenda huo.",
  "Profile retired.": "Wasifu umestaafishwa.",
  "Profile saved. Its earlier connection test no longer counts; run it again.":
    "Wasifu umehifadhiwa. Jaribio lake la awali halihesabiwi tena; liendeshe tena.",
  "Project created with a Sandbox and a Live environment.":
    "Mradi umeundwa na mazingira ya Sandbox na Live.",
  "Project disabled.": "Mradi umezimwa.",
  "Project enabled.": "Mradi umewashwa.",
  "Proof that mail is signed": "Uthibitisho kuwa barua imetiwa saini",
  "Publish the new records first; activating earlier would make mail fail DKIM.":
    "Chapisha rekodi mpya kwanza; kuwasha mapema kungefanya barua ishindwe DKIM.",
  "Published templates only. Variables available: subject, sender, mailbox.":
    "Violezo vilivyochapishwa pekee. Vigezo vinavyopatikana: subject, sender, mailbox.",
  "Published version": "Toleo lililochapishwa",
  "Published versions can never be changed. Applications that do not pin a version start using it at once.":
    "Matoleo yaliyochapishwa hayabadiliki kamwe. Programu zisizobandika toleo huanza kuyatumia mara moja.",
  Queue: "Foleni",
  "Queued again.": "Imewekwa kwenye foleni tena.",
  "Queued for sending.": "Imewekwa kwenye foleni ya kutumwa.",
  "Queued from project": "Imewekwa kwenye foleni kutoka mradi",
  "Queued now.": "Imewekwa kwenye foleni sasa.",
  "Quick start": "Mwanzo wa haraka",
  Raised: "Imeibuliwa",
  "Rate per minute": "Kasi kwa dakika",
  "Re-queued.": "Imewekwa foleni tena.",
  "Read-write key from Mailcow → System → Configuration → Access → API.":
    "Ufunguo wa kusoma na kuandika kutoka Mailcow → System → Configuration → Access → API.",
  "Reason (required)": "Sababu (lazima)",
  Received: "Imepokelewa",
  "Received message, headers included": "Ujumbe uliopokelewa, pamoja na vichwa",
  Receiving: "Kupokea",
  "Recent messages": "Ujumbe wa karibuni",
  "Recipient (full address)": "Mpokeaji (anwani kamili)",
  Recipients: "Wapokeaji",
  "Recipients not reached yet will not get it, and queued messages are cancelled. This cannot be undone.":
    "Wapokeaji ambao hawajafikiwa bado hawatakipata, na ujumbe ulio kwenye foleni utaghairiwa. Hili haliwezi kutenduliwa.",
  "Record outcome": "Rekodi matokeo",
  "Record the real outcome": "Rekodi matokeo halisi",
  "Record this message as": "Rekodi ujumbe huu kama",
  "Records checked.": "Rekodi zimekaguliwa.",
  "Released.": "Imeachiliwa.",
  Remove: "Ondoa",
  "Remove operator access from": "Ondoa ufikiaji wa mwendeshaji kutoka kwa",
  "Remove the blocked addresses listed below.":
    "Ondoa anwani zilizozuiwa zilizoorodheshwa hapa chini.",
  "Remove the suppression for": "Ondoa suppression ya",
  "Remove those first.": "Ondoa hizo kwanza.",
  Replay: "Rudia",
  "Reply from": "Jibu kutoka",
  "Reply to": "Jibu kwa",
  "Requests above a limit get HTTP 429 with Retry-After. Bulk announcements have their own limits.":
    "Maombi yanayozidi kikomo hupata HTTP 429 na Retry-After. Matangazo ya barua nyingi yana vikomo vyake.",
  Required: "Lazima",
  "Reset two-step sign-in for": "Weka upya kuingia kwa hatua mbili kwa",
  "Restored.": "Imerejeshwa.",
  Result: "Matokeo",
  "Resumed.": "Imeendelezwa tena.",
  Retire: "Staafisha",
  "Retire this profile?": "Kustaafisha wasifu huu?",
  "Retry every deferred message now?": "Kujaribu tena kila ujumbe ulioahirishwa sasa?",
  "Retrying now.": "Inajaribu tena sasa.",
  "Reusable messages with variables, in English and Kiswahili. Published versions never change; usable from Compose, Bulk send and the API by slug.":
    "Ujumbe unaoweza kutumika tena wenye vigezo, kwa Kiingereza na Kiswahili. Matoleo yaliyochapishwa hayabadiliki kamwe; hutumika kutoka Compose, Bulk send na API kwa slug.",
  Review: "Kagua",
  Rollback: "Kurudisha nyuma",
  Rotate: "Badilisha",
  "Rotate secret": "Badilisha siri",
  "Rotate the signing secret?": "Kubadilisha siri ya kusaini?",
  "Rotate this key?": "Kubadilisha ufunguo huu?",
  "Rule deleted.": "Kanuni imefutwa.",
  "Rule turned off.": "Kanuni imezimwa.",
  "Rule turned on.": "Kanuni imewashwa.",
  "Rules that act on incoming mail, in order. Auto-replies never answer automatic mail and go at most once per sender per day.":
    "Kanuni zinazoshughulikia barua zinazoingia, kwa mpangilio. Majibu ya kiotomatiki hayajibu kamwe barua za kiotomatiki na hutumwa mara moja kwa mtumaji kwa siku.",
  "Run `njiwa-mail mta-agent` on the mail host and set MTA_AGENT_SOCKET and MTA_AGENT_TOKEN for the API (see Operations: Mail queue controls).":
    "Endesha `njiwa-mail mta-agent` kwenye seva ya barua na uweke MTA_AGENT_SOCKET na MTA_AGENT_TOKEN kwa API (angalia Operations: Mail queue controls).",
  "Run history": "Historia ya uendeshaji",
  "Run the installer again so it creates their keys, then publish the DKIM records it prints.":
    "Endesha kisakinishi tena ili kiunde funguo zao, kisha chapisha rekodi za DKIM inazochapisha.",
  "Run this request. The sender is this project's default sender.":
    "Endesha ombi hili. Mtumaji ni mtumaji chaguomsingi wa mradi huu.",
  "SMTP host": "Mwenyeji wa SMTP",
  "SMTP is set in the server environment": "SMTP imewekwa kwenye mazingira ya seva",
  "SMTP_HOST is set in the server environment and takes precedence over the saved settings. A test only counts for the saved settings when both are identical.":
    "SMTP_HOST imewekwa kwenye mazingira ya seva na inatangulia mipangilio iliyohifadhiwa. Jaribio huhesabiwa kwa mipangilio iliyohifadhiwa tu pale yote mawili yanapofanana.",
  "SPF include": "SPF include",
  "Sandbox mail in this project. Nothing here reaches real recipients.":
    "Barua za Sandbox katika mradi huu. Hakuna kinachofika kwa wapokeaji halisi.",
  "Sandbox: the message is captured for review and nothing leaves the server.":
    "Sandbox: ujumbe unanaswa kwa ukaguzi na hakuna kinachotoka kwenye seva.",
  "Save a draft to preview it.": "Hifadhi rasimu ili kuiona hakikisho.",
  "Save as draft": "Hifadhi kama rasimu",
  "Save key": "Hifadhi ufunguo",
  "Save limits": "Hifadhi vikomo",
  "Save profile": "Hifadhi wasifu",
  "Save rule": "Hifadhi kanuni",
  "Save sending facts": "Hifadhi taarifa za utumaji",
  "Saved. Check each domain again to see the new requirements.":
    "Imehifadhiwa. Kagua kila kikoa tena kuona mahitaji mapya.",
  "Saved. Publish the records below and run the check again.":
    "Imehifadhiwa. Chapisha rekodi zilizo hapa chini na uendeshe ukaguzi tena.",
  "Saving withdraws this domain's SPF and DMARC pass until the check is run again, so Live mail pauses until the new records are published.":
    "Kuhifadhi huondoa ufaulu wa SPF na DMARC wa kikoa hiki hadi ukaguzi uendeshwe tena, kwa hiyo barua za Live zinasitishwa hadi rekodi mpya zichapishwe.",
  "Saving…": "Inahifadhi…",
  "Scheduled.": "Imeratibiwa.",
  "Search projects": "Tafuta miradi",
  "Search sender, subject or body": "Tafuta mtumaji, mada au mwili",
  "Secret rotated.": "Siri imebadilishwa.",
  "Send a message in Sandbox with Compose or with a sandbox API key.":
    "Tuma ujumbe kwenye Sandbox kwa Compose au kwa ufunguo wa API wa sandbox.",
  "Send a test": "Tuma jaribio",
  "Send again": "Tuma tena",
  "Send at": "Tuma saa",
  "Send at (optional)": "Tuma saa (si lazima)",
  "Send directly": "Tuma moja kwa moja",
  "Send later (optional)": "Tuma baadaye (si lazima)",
  "Send limits": "Vikomo vya kutuma",
  "Send limits for": "Vikomo vya kutuma vya",
  "Send test": "Tuma jaribio",
  "Send test to": "Tuma jaribio kwa",
  "Send the": "Tuma",
  "Send this message again?": "Kutuma ujumbe huu tena?",
  "Send through the queue": "Tuma kupitia foleni",
  "Send through the queue to test the real path: the message is accepted, queued and sent by the worker, and the result is recorded for these settings. Send directly for a quick check of the connection only.":
    "Tuma kupitia foleni ili kujaribu njia halisi: ujumbe unakubaliwa, unawekwa foleni na kutumwa na worker, na matokeo yanarekodiwa kwa mipangilio hii. Tuma moja kwa moja kwa ukaguzi wa haraka wa muunganisho pekee.",
  "Sender blocked.": "Mtumaji amezuiwa.",
  "Sender contains": "Mtumaji ana",
  "Sender removed.": "Mtumaji ameondolewa.",
  "Senders must be on a verified sending domain of this project.":
    "Watumaji lazima wawe kwenye kikoa cha kutuma kilichothibitishwa cha mradi huu.",
  Sending: "Kutuma",
  "Sending IP addresses or ranges": "Anwani za IP au safu za kutuma",
  "Sending and receiving": "Kutuma na kupokea",
  "Sending…": "Inatuma…",
  "Sent to the sandbox. Nothing left the server.":
    "Imetumwa kwenye sandbox. Hakuna kilichotoka kwenye seva.",
  "Separate addresses with commas.": "Tenganisha anwani kwa koma.",
  Service: "Huduma",
  "Service announcements to people who already use your product. Not for marketing to bought or scraped lists.":
    "Matangazo ya huduma kwa watu wanaotumia bidhaa yako tayari. Si kwa uuzaji kwa orodha zilizonunuliwa au zilizokwanguliwa.",
  "Set up in Mailcow": "Sanidi kwenye Mailcow",
  "Set up the queue agent to see Postfix and signer health here.":
    "Weka queue agent ili kuona afya ya Postfix na kitia saini hapa.",
  "Setup is complete. The Dashboard is now your landing page.":
    "Usanidi umekamilika. Dashboard sasa ndiyo ukurasa wako wa kuanzia.",
  "Shared templates are read-only here. Duplicate it to change it for this project.":
    "Violezo vya pamoja ni vya kusoma tu hapa. Vinakili ili kuvibadilisha kwa mradi huu.",
  Show: "Onyesha",
  "Show headers": "Onyesha vichwa",
  "Shown to recipients, for example “Njiwa Support”.":
    "Huonyeshwa kwa wapokeaji, kwa mfano “Njiwa Support”.",
  "Signed mail verified": "Barua iliyotiwa saini imethibitishwa",
  "Signing secret": "Siri ya kusaini",
  Slug: "Slug",
  "Slug for the copy": "Slug ya nakala",
  "Soft bounces": "Soft bounces",
  "Spam complaints from feedback loops, and bounces. A complaint suppresses the recipient and pauses any announcement it came from.":
    "Malalamiko ya spam kutoka feedback loops, na bounces. Malalamiko huzuia mpokeaji na husitisha tangazo lolote lililotoka kwake.",
  "Start sending?": "Kuanza kutuma?",
  "Start with a project. Each project has a Sandbox, where mail is captured, and a Live environment for real mail.":
    "Anza na mradi. Kila mradi una Sandbox, ambapo barua hunaswa, na mazingira ya Live kwa barua halisi.",
  "Started.": "Imeanzishwa.",
  "Stored encrypted; never shown again.": "Imehifadhiwa kwa usimbaji fiche; haionyeshwi tena.",
  "Subject contains": "Mada ina",
  "Subject or template": "Mada au kiolezo",
  Succeeded: "Imefaulu",
  Summary: "Muhtasari",
  Suppress: "Zuia",
  Suppressed: "Imezuiwa",
  Suppression: "Suppression",
  "Suppression removed.": "Suppression imeondolewa.",
  Switch: "Badilisha",
  "Switch mail delivery?": "Kubadilisha utumaji wa barua?",
  "Switch to": "Badilisha kwenda",
  "Switch to this profile": "Badilisha kwenda wasifu huu",
  "Template (optional)": "Kiolezo (si lazima)",
  "Template duplicated.": "Kiolezo kimenakiliwa.",
  "Template, not a record to copy: replace the part in <…> with your mail server's details before publishing.":
    "Kiolezo, si rekodi ya kunakili: badilisha sehemu iliyo ndani ya <…> kwa maelezo ya seva yako ya barua kabla ya kuchapisha.",
  "Temporary password": "Nenosiri la muda",
  Test: "Jaribio",
  "Test against a recent message": "Jaribu kwa ujumbe wa karibuni",
  "Test and history": "Jaribio na historia",
  "Test captured in the Sandbox.": "Jaribio limenaswa kwenye Sandbox.",
  "Test queued.": "Jaribio limewekwa kwenye foleni.",
  "Test queued. The result appears above once the worker has sent it.":
    "Jaribio limewekwa kwenye foleni. Matokeo yataonekana hapo juu worker akishalituma.",
  "Test sender": "Mtumaji wa jaribio",
  "Testing…": "Inajaribu…",
  Text: "Maandishi",
  "That code was not accepted. Request failed": "Msimbo huo haukukubaliwa. Ombi limeshindwa",
  "The DKIM public key for each domain is entered on that domain's page.":
    "Ufunguo wa umma wa DKIM wa kila kikoa huwekwa kwenye ukurasa wa kikoa hicho.",
  "The Mailcow API is not configured, so do these steps in the Mailcow admin panel:":
    "API ya Mailcow haijasanidiwa, kwa hiyo fanya hatua hizi kwenye paneli ya usimamizi ya Mailcow:",
  "The SPF record must list the server that actually sends the mail (your mail server), not the server Njiwa-Mail runs on, unless they are the same.":
    "Rekodi ya SPF lazima iorodheshe seva inayotuma barua kweli (seva yako ya barua), si seva ambayo Njiwa-Mail inaendeshwa, isipokuwa ni ileile.",
  "The URL must start with https://": "URL lazima ianze na https://",
  "The address stops receiving mail, and its": "Anwani inaacha kupokea barua, na",
  "The body was removed by the retention policy.": "Mwili uliondolewa na sera ya uhifadhi.",
  "The draft could not be opened.": "Rasimu haikuweza kufunguliwa.",
  "The environment takes precedence: the test and the worker use it. The settings below apply when SMTP_HOST is not set.":
    "Mazingira yanatangulia: jaribio na worker huyatumia. Mipangilio iliyo hapa chini inatumika SMTP_HOST isipowekwa.",
  "The host checks run on the server itself and change nothing. Run this on the VPS, then reload this page:":
    "Ukaguzi wa mwenyeji hufanyika kwenye seva yenyewe na hauna mabadiliko. Endesha hii kwenye VPS, kisha pakia ukurasa huu tena:",
  "The installer has not run yet": "Kisakinishi hakijaendeshwa bado",
  "The mail server may or may not have accepted these. They are never retried automatically. Each row suggests an outcome from the evidence we hold; you decide.":
    "Seva ya barua inaweza kuwa imekubali au haikukubali hizi. Hazijaribiwi tena kiotomatiki. Kila safu inapendekeza matokeo kutoka kwenye ushahidi tulio nao; wewe ndiye unaamua.",
  "The mail server tries all deferred messages immediately.":
    "Seva ya barua inajaribu mara moja ujumbe wote ulioahirishwa.",
  "The message and its attachments are deleted permanently.":
    "Ujumbe na viambatisho vyake vinafutwa kabisa.",
  "The message, its events, delivery evidence and bounces are removed. This cannot be undone.":
    "Ujumbe, matukio yake, ushahidi wa utumaji na bounce vinaondolewa. Hili haliwezi kutenduliwa.",
  "The old secret stops working at once. Update your receiver with the new one.":
    "Siri ya zamani inaacha kufanya kazi mara moja. Sasisha kipokeaji chako kwa mpya.",
  "The project can send again.": "Mradi unaweza kutuma tena.",
  "The queue agent answered but could not read the mail queue. If Postfix runs in a container (Mailcow), start the agent with -postfix-container.":
    "Queue agent imejibu lakini haikuweza kusoma foleni ya barua. Ikiwa Postfix inaendeshwa ndani ya kontena (Mailcow), anzisha agent kwa -postfix-container.",
  "The queue agent cannot be reached. Check that njiwa-mail-mta-agent is running.":
    "Queue agent haifikiwi. Hakikisha njiwa-mail-mta-agent inafanya kazi.",
  "The queue agent is not set up": "Queue agent haijasanidiwa",
  "The response is 202 with an id and status “queued”. Repeat the same Idempotency-Key to retry safely; it never sends twice.":
    "Jibu ni 202 lenye id na hali “queued”. Rudia Idempotency-Key ileile kujaribu tena kwa usalama; haitumi mara mbili kamwe.",
  "The rule and its run history are deleted.": "Kanuni na historia yake ya uendeshaji vinafutwa.",
  "The secret is shown once, right after you create it.":
    "Siri huonyeshwa mara moja, mara tu baada ya kuiunda.",
  "The slug is how applications choose this template.":
    "Slug ndiyo njia programu huchagua kiolezo hiki.",
  "The steps for this project. Each shows its real state; open any step directly. Sandbox works before setup is complete.":
    "Hatua za mradi huu. Kila moja inaonyesha hali yake halisi; fungua hatua yoyote moja kwa moja. Sandbox hufanya kazi kabla usanidi haujakamilika.",
  "The template must declare a text variable unsubscribe_url and show it; other variables come from CSV columns.":
    "Kiolezo lazima kitangaze kigezo cha maandishi unsubscribe_url na kukionyesha; vigezo vingine hutoka kwenye safu za CSV.",
  "The temporary password needs at least 12 characters.":
    "Nenosiri la muda linahitaji angalau herufi 12.",
  "The whole service, across all projects, with live health, scheduled jobs and updates.":
    "Huduma yote, katika miradi yote, pamoja na afya ya moja kwa moja, kazi zilizopangwa na masasisho.",
  "The whole service, across all projects.": "Huduma nzima, katika miradi yote.",
  Then: "Kisha",
  "There is no circuit breaker: a temporary failure is retried per message with backoff; a message whose outcome is unknown is never retried automatically.":
    "Hakuna circuit breaker: hitilafu ya muda hujaribiwa tena kwa kila ujumbe kwa backoff; ujumbe usio na matokeo yanayojulikana haujaribiwi tena kiotomatiki kamwe.",
  "There is no project named": "Hakuna mradi uitwao",
  "These addresses will not receive mail:": "Anwani hizi hazitapokea barua:",
  "These verified sending domains have no DKIM key on the mail host yet:":
    "Vikoa hivi vilivyothibitishwa vya kutuma bado havina ufunguo wa DKIM kwenye seva ya barua:",
  "They are signed out and cannot sign in.": "Wanatolewa na hawawezi kuingia.",
  "They are signed out and sign in again with the new access.":
    "Wanatolewa na wanaingia tena kwa ufikiaji mpya.",
  "They can sign in again.": "Wanaweza kuingia tena.",
  "This domain has no DKIM key on your mail host yet. Run the installer again (Admin → Mail host shows the exact command), then publish the DKIM record it prints.":
    "Kikoa hiki bado hakina ufunguo wa DKIM kwenye seva yako ya barua. Endesha kisakinishi tena (Admin → Mail host inaonyesha amri kamili), kisha chapisha rekodi ya DKIM inayochapisha.",
  "This domain is for sending only.": "Kikoa hiki ni cha kutuma tu.",
  "This environment is disabled.": "Mazingira haya yamezimwa.",
  "This message answers": "Ujumbe huu unajibu",
  "This project has no mailbox yet. Create one to receive mail.":
    "Mradi huu hauna kisanduku bado. Unda kimoja kupokea barua.",
  "This template has no variables.": "Kiolezo hiki hakina vigezo.",
  Thread: "Mnyororo wa mazungumzo",
  Timeline: "Ratiba ya matukio",
  "To date": "Hadi tarehe",
  "Too many wrong codes. Try again in a few minutes. Request failed":
    "Misimbo mingi mibaya. Jaribu tena baada ya dakika chache. Ombi limeshindwa",
  "Transfer to project": "Hamisha kwenda mradi",
  Troubleshooting: "Utatuzi wa matatizo",
  Type: "Aina",
  "Type the queue ID to confirm": "Andika kitambulisho cha foleni kuthibitisha",
  Unclassified: "Haijaainishwa",
  "Unknown outcome": "Matokeo yasiyojulikana",
  "Unsaved changes. Preview shows the saved version.":
    "Mabadiliko hayajahifadhiwa. Hakikisho linaonyesha toleo lililohifadhiwa.",
  "Up to 7 days ahead, in your time zone.": "Hadi siku 7 mbele, kwa saa za eneo lako.",
  "Upload CSV": "Pakia CSV",
  "Use -record with the dkim-rotate commands so this page shows their state.":
    "Tumia -record na amri za dkim-rotate ili ukurasa huu uonyeshe hali yake.",
  "Use 1–64 letters, digits, dashes or underscores.":
    "Tumia herufi, tarakimu, vistari au mistari chini 1–64.",
  "Use a published template instead of writing the message.":
    "Tumia kiolezo kilichochapishwa badala ya kuandika ujumbe.",
  "Use a template": "Tumia kiolezo",
  "Use lowercase letters, digits, dot, dash, underscore or plus.":
    "Tumia herufi ndogo, tarakimu, nukta, kistari, mstari chini au plus.",
  "Use only for bulk announcements": "Tumia kwa matangazo ya barua nyingi pekee",
  "Use this when the device and recovery codes are lost. They are signed out and must set it up again.":
    "Tumia hii pale kifaa na misimbo ya kurejesha vimepotea. Wanatolewa na lazima waiweke tena.",
  "Use {{name}} for a CSV column. An unsubscribe link is added at the end.":
    "Tumia {{name}} kwa safu ya CSV. Kiungo cha kujiondoa huongezwa mwishoni.",
  "Used but not declared:": "Vimetumika lakini havijatangazwa:",
  "User added.": "Mtumiaji ameongezwa.",
  Username: "Jina la mtumiaji",
  Value: "Thamani",
  "Variable name": "Jina la kigezo",
  Variables: "Vigezo",
  "Variables from CSV:": "Vigezo kutoka CSV:",
  Verified: "Imethibitishwa",
  "Verify ownership first, then add senders.": "Thibitisha umiliki kwanza, kisha ongeza watumaji.",
  "Version history": "Historia ya matoleo",
  "View capture": "Tazama kilichonaswa",
  "Waiting to retry": "Inasubiri kujaribu tena",
  "Webhook endpoint": "Endpoint ya webhook",
  "What each record does, how to publish it, and what to do when a check fails.":
    "Kila rekodi hufanya nini, jinsi ya kuichapisha, na la kufanya ukaguzi unaposhindwa.",
  "What the installer did on your mail server, whether delivery evidence is arriving, and the state of DKIM keys. Changes are made with the installer on the server.":
    "Kisakinishi kilichofanya nini kwenye seva yako ya barua, kama ushahidi wa utumaji unafika, na hali ya funguo za DKIM. Mabadiliko hufanywa kwa kisakinishi kwenye seva.",
  "What was written": "Kilichoandikwa",
  "What your mail server sends from": "Seva yako ya barua hutuma kutoka wapi",
  When: "Lini",
  "When (all that are filled must match)": "Lini (vyote vilivyojazwa lazima vilingane)",
  "When mail arrives at": "Barua inapofika kwa",
  "Where alerts are sent": "Mahali tahadhari zinapotumwa",
  "Where your mail server relays received mail and bounces to Njiwa-Mail, as host:port on a private network. Used for the reachability check.":
    "Mahali seva yako ya barua inapotuma barua zilizopokelewa na bounce kwa Njiwa-Mail, kama host:port kwenye mtandao wa kibinafsi. Hutumika kwa ukaguzi wa kufikika.",
  "Which application uses it, for example “billing service”.":
    "Ni programu gani inaitumia, kwa mfano “billing service”.",
  "Whole number": "Nambari kamili",
  "Whole numbers only.": "Nambari kamili pekee.",
  "Why recipients were skipped or failed": "Kwa nini wapokeaji waliruka au walishindwa",
  "With the API, the Domains page can add domains, create DKIM keys and add the inbound transport for you. Without it, the Domains page shows the manual steps. Njiwa-Mail never changes global Mailcow settings.":
    "Kwa API, ukurasa wa Domains unaweza kuongeza vikoa, kuunda funguo za DKIM na kuongeza usafirishaji wa inbound kwa niaba yako. Bila hiyo, ukurasa wa Domains unaonyesha hatua za mkono. Njiwa-Mail haibadilishi kamwe mipangilio ya jumla ya Mailcow.",
  "Without Kiswahili content, Kiswahili requests fall back to English.":
    "Bila maudhui ya Kiswahili, maombi ya Kiswahili hurudi kwa Kiingereza.",
  "Write a message with Compose, or send from your application with an API key.":
    "Andika ujumbe kwa Compose, au tuma kutoka programu yako kwa ufunguo wa API.",
  "Write a message.": "Andika ujumbe.",
  "Write the message.": "Andika ujumbe.",
  "Written message": "Ujumbe ulioandikwa",
  "You will get the DNS records to publish next.": "Utapata rekodi za DNS za kuchapisha baadaye.",
  "Your mail server must also allow the SMTP login to send as this address. See Delivery infrastructure.":
    "Seva yako ya barua lazima pia iruhusu kuingia kwa SMTP kutuma kama anwani hii. Angalia Delivery infrastructure.",
  "Your mail server's DKIM key for this domain":
    "Ufunguo wa DKIM wa seva yako ya barua kwa kikoa hiki",
  "Your mail server's host name, for example mail.example.com.":
    "Jina la mwenyeji wa seva yako ya barua, kwa mfano mail.example.com.",
  "Your new API key": "Ufunguo wako mpya wa API",
  active: "inatumika",
  "address not set": "anwani haijawekwa",
  "an inbound message": "ujumbe unaoingia",
  and: "na",
  "and all mail it received are deleted now.": "na barua zote ilizopokea zinafutwa sasa.",
  "any mailbox": "kisanduku chochote",
  archive: "hifadhi",
  archived: "imehifadhiwa kwenye kumbukumbu",
  "auto-reply with": "jibu la kiotomatiki lenye",
  "bulk only": "barua nyingi pekee",
  "call a webhook": "ita webhook",
  "catch-all": "catch-all",
  clear: "futa",
  current: "ya sasa",
  day: "siku",
  default: "chaguomsingi",
  "domain(s) were verified by more than one project before this version. No project can send Live mail from them until you assign each one.":
    "kikoa(vikoa) kilithibitishwa na zaidi ya mradi mmoja kabla ya toleo hili. Hakuna mradi unaoweza kutuma barua za Live kutoka huko hadi uvikabidhi kimoja kimoja.",
  draft: "rasimu",
  "draft only": "rasimu pekee",
  "environment. A Sandbox key can never send real mail.":
    "mazingira. Ufunguo wa Sandbox hauwezi kutuma barua halisi kamwe.",
  "for real (Live).": "kwa kweli (Live).",
  "forward to": "peleka kwa",
  "full name": "jina kamili",
  "has an attachment": "ina kiambatisho",
  "has attachments": "ina viambatisho",
  healthy: "nzuri",
  "host:port, for example njiwa-inbound:2525": "host:port, kwa mfano njiwa-inbound:2525",
  "in 24 hours": "ndani ya saa 24",
  "in the Sandbox (captured only).": "kwenye Sandbox (zinanaswa tu).",
  "installer not run yet": "kisakinishi hakijaendeshwa bado",
  last: "ya mwisho",
  "last checked": "ilikaguliwa mwisho",
  "last test failed": "jaribio la mwisho limeshindwa",
  "last test passed": "jaribio la mwisho limefaulu",
  message: "ujumbe",
  messages: "ujumbe",
  no: "hapana",
  "no host": "hakuna mwenyeji",
  "no — see Mail server": "hapana — angalia Seva ya barua",
  none: "hakuna",
  "not matched": "haijalingana",
  "not on this environment's approved recipient list":
    "haiko kwenye orodha ya wapokeaji walioidhinishwa ya mazingira haya",
  "not published": "haijachapishwa",
  "not set": "haijawekwa",
  "not tested": "haijajaribiwa",
  "not verified": "haijathibitishwa",
  "nothing yet": "hakuna bado",
  off: "imezimwa",
  on: "imewashwa",
  "only PDF, PNG, JPEG and plain text files can be attached.":
    "faili za PDF, PNG, JPEG na maandishi matupu pekee ndizo zinaweza kuambatishwa.",
  "or you cannot open it. Check the link, or pick a project you can use.":
    "au huwezi kuifungua. Angalia kiungo, au chagua mradi unaoweza kutumia.",
  "our message": "ujumbe wetu",
  "pending Live messages through the new profile. Their sender domains may need new SPF/DKIM records for it.":
    "ujumbe wa Live unaosubiri kupitia wasifu mpya. Vikoa vya watumaji wao vinaweza kuhitaji rekodi mpya za SPF/DKIM kwa huo.",
  "per minute": "kwa dakika",
  "previous profile, for rollback": "wasifu wa awali, kwa kurudisha nyuma",
  published: "imechapishwa",
  "queue ID": "kitambulisho cha foleni",
  "re-checking every minute while this page is open":
    "inakagua tena kila dakika ukurasa huu ukiwa wazi",
  "recipient is suppressed": "mpokeaji amezuiwa",
  "recipients will get this announcement": "wapokeaji watapata tangazo hili",
  required: "lazima",
  revision: "toleo",
  runs: "uendeshaji",
  "sender contains": "mtumaji ana",
  "sent message": "ujumbe uliotumwa",
  shared: "vya pamoja",
  silent: "kimya",
  since: "tangu",
  "spam score": "alama ya spam",
  starts: "huanza",
  "stored messages and their attachments are deleted.":
    "ujumbe uliohifadhiwa na viambatisho vyake vinafutwa.",
  "subject contains": "mada ina",
  suppressed: "imezuiwa",
  tested: "imejaribiwa",
  "unique valid addresses": "anwani halali za kipekee",
  unread: "haijasomwa",
  "view the message": "tazama ujumbe",
  weak: "dhaifu",
  "will belong to": "itakuwa ya",
  "will no longer be stored in this environment, and their messages here are archived.":
    "haitahifadhiwa tena kwenye mazingira haya, na ujumbe wao hapa unawekwa kwenye kumbukumbu.",
  "with selector": "na selector",
  "with the Njiwa-Mail inbound listener as next hop.":
    "ikiwa na inbound listener ya Njiwa-Mail kama hatua inayofuata.",
  "with the “Send written messages” permission.": "na ruhusa ya “Send written messages”.",
  yes: "ndiyo",
  you: "wewe",
  "“submitted” means the mail server accepted the message. Njiwa-Mail does not claim delivery to the inbox.":
    "“submitted” inamaanisha seva ya barua ilikubali ujumbe. Njiwa-Mail haidai kuwa umefika kwenye sanduku la barua.",
  // Dashboard: messages by state
  "In progress": "Inaendelea",
  Problems: "Matatizo",
  Stopped: "Imesimamishwa",
  "All messages": "Ujumbe wote",
  "messages in total": "ujumbe kwa jumla",
  "Share of messages in each state": "Mgawanyo wa ujumbe kwa kila hali",
  // Audit log: export, integrity and filters
  Activity: "Shughuli",
  "All activity": "Shughuli zote",
  "Sign-in and sessions": "Kuingia na vipindi",
  "Chain head": "Kichwa cha mnyororo",
  "chain head hash": "hash ya kichwa cha mnyororo",
  Download: "Pakua",
  Downloaded: "Imepakuliwa",
  "Downloaded the first": "Zimepakuliwa za kwanza",
  "Entries before": "Maingizo kabla ya",
  "Entries matching the current filters": "Maingizo yanayolingana na vichujio vya sasa",
  "Every change made by a person or an API key. Entries are append-only and hash-chained, so any later change is detectable.":
    "Kila badiliko lililofanywa na mtu au ufunguo wa API. Maingizo yanaongezwa tu na yamefungwa kwa mnyororo wa hash, hivyo badiliko lolote la baadaye linagundulika.",
  "Every entry in the log": "Kila ingizo kwenye kumbukumbu",
  "Preparing…": "Inaandaa…",
  "Tampering detected at entry": "Uchezewaji umegunduliwa kwenye ingizo",
  "The audit log is intact": "Kumbukumbu ya ukaguzi iko salama",
  "Verify integrity": "Thibitisha uadilifu",
  entries: "maingizo",
  "entries checked against the hash chain.": "maingizo yamekaguliwa dhidi ya mnyororo wa hash.",
  "entries. Narrow the filters to export the rest.":
    "maingizo. Punguza vichujio ili kupakua yaliyobaki.",
  hash: "hash",
  "were removed by the retention policy.": "yaliondolewa na sera ya muda wa kuhifadhi.",
  "PDF report": "Ripoti ya PDF",
  "To read, print or file": "Kusoma, kuchapisha au kuhifadhi",
  "For a spreadsheet": "Kwa lahajedwali",
  "For a SIEM or log pipeline": "Kwa SIEM au mfumo wa kumbukumbu",
  "Audit log (days)": "Kumbukumbu ya ukaguzi (siku)",
  "Where every message in this project is now.": "Mahali kila ujumbe wa mradi huu ulipo sasa.",
  "Nothing here right now.": "Hakuna kitu hapa kwa sasa.",
  Submitting: "Inatumwa",
  Total: "Jumla",
  // Existing mail server setup and follow-ups
  "Adds the sending domain and generates a DKIM key only if missing. No service restart or inbound transport change. You will review DNS changes before Cloudflare publishing.":
    "Huongeza kikoa cha kutuma na kutengeneza ufunguo wa DKIM ikiwa tu haupo. Hakuna huduma itakayowashwa upya wala mabadiliko ya usafirishaji wa barua zinazoingia. Utakagua mabadiliko ya DNS kabla ya kuchapisha kwenye Cloudflare.",
  "Advanced Settings and installation status": "Mipangilio ya hali ya juu na hali ya usakinishaji",
  "Advanced connection settings": "Mipangilio ya hali ya juu ya muunganisho",
  "Apply reviewed plan": "Tekeleza mpango uliokaguliwa",
  "Authorized sender override": "Mtumaji mbadala aliyeidhinishwa",
  "Change settings": "Badilisha mipangilio",
  "Checking connection…": "Inakagua muunganisho…",
  "Connect Mailcow management API in Advanced Settings":
    "Unganisha API ya usimamizi ya Mailcow kwenye Mipangilio ya hali ya juu",
  "Connect and test": "Unganisha na jaribu",
  "Connected. Send a test email below.": "Imeunganishwa. Tuma barua pepe ya majaribio hapa chini.",
  "Connection failed. Your saved settings have not changed.":
    "Muunganisho umeshindikana. Mipangilio yako iliyohifadhiwa haijabadilika.",
  "DKIM must come from your sending server. For Mailcow, Njiwa can add this sending domain and obtain its signing key, then refresh the Cloudflare plan. Existing keys are preserved; inbound routing is unchanged.":
    "DKIM lazima itoke kwenye seva yako ya kutuma. Kwa Mailcow, Njiwa inaweza kuongeza kikoa hiki cha kutuma na kupata ufunguo wake wa kusaini, kisha kusasisha mpango wa Cloudflare. Funguo zilizopo hubaki; njia ya barua zinazoingia haibadiliki.",
  "Default sender": "Mtumaji chaguo-msingi",
  "Enter a whole number.": "Weka namba kamili.",
  "For example mail.example.com. Use the hostname on your mail server's certificate.":
    "Kwa mfano mail.example.com. Tumia jina la seva lililo kwenye cheti cha seva yako ya barua.",
  "Keys created. Publish the DKIM records on the domain page.":
    "Funguo zimetengenezwa. Chapisha rekodi za DKIM kwenye ukurasa wa kikoa.",
  "Leave blank to reuse the saved password for the same host and username.":
    "Acha wazi ili kutumia tena nenosiri lililohifadhiwa kwa seva na jina la mtumiaji hilohilo.",
  "Mail server connected": "Seva ya barua imeunganishwa",
  "Mailbox password": "Nenosiri la sanduku la barua",
  "Mailbox username": "Jina la mtumiaji la sanduku la barua",
  "Njiwa-Mail sends through this server. You do not need to connect it again.":
    "Njiwa-Mail hutuma kupitia seva hii. Huhitaji kuiunganisha tena.",
  "No events match this search.": "Hakuna matukio yanayolingana na utafutaji huu.",
  "Only needed if the sender differs from your mailbox username.":
    "Inahitajika tu ikiwa mtumaji ni tofauti na jina la mtumiaji la sanduku lako la barua.",
  "Optional next step: inbound mail and bounces":
    "Hatua inayofuata (si lazima): barua zinazoingia na barua zilizorudishwa",
  "Outbound sending works without an inbound listener or bounce address. For an existing Mailcow mailbox, the supported IMAP poller can ingest messages over verified TLS on port 993 without changing Postfix. An operator can configure IMAP_HOST, IMAP_USERNAME, IMAP_PASSWORD and IMAP_MAILBOX on the Njiwa inbound service. Use a dedicated mailbox: successfully ingested messages are marked as read. Bounce processing requires reports to reach that mailbox.":
    "Kutuma barua kunafanya kazi bila kipokezi cha barua zinazoingia wala anwani ya barua zilizorudishwa. Kwa sanduku la barua la Mailcow lililopo, kisomaji cha IMAP kinachotumika kinaweza kupokea ujumbe kupitia TLS iliyothibitishwa kwenye port 993 bila kubadilisha Postfix. Msimamizi anaweza kuweka IMAP_HOST, IMAP_USERNAME, IMAP_PASSWORD na IMAP_MAILBOX kwenye huduma ya Njiwa ya barua zinazoingia. Tumia sanduku la barua maalum: ujumbe uliopokelewa kwa mafanikio huwekwa alama kuwa umesomwa. Uchakataji wa barua zilizorudishwa unahitaji ripoti zifike kwenye sanduku hilo.",
  "Port 587 with STARTTLS is selected by default. TLS certificate verification is always enabled.":
    "Port 587 na STARTTLS imechaguliwa kwa chaguo-msingi. Uthibitishaji wa cheti cha TLS huwa umewashwa kila wakati.",
  "Prepare host plan": "Andaa mpango wa seva",
  "Set up this mail host": "Sanidi seva hii ya barua",
  "Scan the host, review the exact plan and digest, then approve installation through the authenticated host agent.":
    "Changanua seva, kagua mpango halisi na muhtasari wake, kisha uidhinishe usakinishaji kupitia wakala wa seva aliyeidhinishwa.",
  "Prepare plan": "Andaa mpango",
  "Approve and install": "Idhinisha na sakinisha",
  "Plan digest": "Muhtasari wa mpango",
  Packages: "Pakiti",
  Blockers: "Vizuizi",
  Warnings: "Maonyo",
  "Installing on the host": "Inasakinisha kwenye seva",
  "Host installation completed": "Usakinishaji wa seva umekamilika",
  "Roll back": "Rudisha nyuma",
  "The mail host plan could not be prepared.": "Mpango wa seva ya barua haukuweza kuandaliwa.",
  "The approved plan could not be applied.": "Mpango ulioidhinishwa haukuweza kutekelezwa.",
  "The host could not be rolled back.": "Seva haikuweza kurudishwa.",
  "Prepare signing domain": "Andaa kikoa cha kusaini",
  "Prepare the host plan, review its digest, then apply it. The mail host creates the keys. The commands below remain when the host agent is not connected.":
    "Andaa mpango wa seva, kagua muhtasari wake, kisha uutekeleze. Seva ya barua hutengeneza funguo. Amri zilizo hapa chini hubaki pale wakala wa seva hajaunganishwa.",
  "Prepare these values on the server that sends your mail. Njiwa-Mail can then include the real records in your Cloudflare plan.":
    "Andaa thamani hizi kwenye seva inayotuma barua zako. Njiwa-Mail kisha inaweza kujumuisha rekodi halisi kwenye mpango wako wa Cloudflare.",
  "Prepare this domain on Mailcow?": "Uandae kikoa hiki kwenye Mailcow?",
  "SMTP hostname": "Jina la seva ya SMTP",
  "SMTP is controlled by the server environment. Update that configuration before connecting another server.":
    "SMTP inadhibitiwa na mazingira ya seva. Sasisha usanidi huo kabla ya kuunganisha seva nyingine.",
  "SMTP port": "Port ya SMTP",
  "SMTP server": "Seva ya SMTP",
  "Sending server setup needed": "Usanidi wa seva ya kutuma unahitajika",
  "Server type": "Aina ya seva",
  "Showing events that match": "Inaonyesha matukio yanayolingana na",
  "Stored encrypted. Never displayed again.": "Huhifadhiwa kwa usimbaji fiche. Haionyeshwi tena.",
  "TLS mode": "Hali ya TLS",
  "Test recipient": "Mpokeaji wa majaribio",
  "The connection check failed. Review the settings below.":
    "Ukaguzi wa muunganisho umeshindikana. Kagua mipangilio hapa chini.",
  "The host did not apply this plan.": "Seva haikutekeleza mpango huu.",
  "The host plan could not be prepared.": "Mpango wa seva haukuweza kuandaliwa.",
  "Use a mailbox you already have. Njiwa-Mail connects securely to your server; no new VPS or Mailcow installation is needed.":
    "Tumia sanduku la barua ulilonalo tayari. Njiwa-Mail huunganisha kwa usalama kwenye seva yako; hakuna haja ya VPS mpya au usakinishaji wa Mailcow.",
  "Usually your full mailbox email address. This is also the default sender.":
    "Kwa kawaida ni anwani kamili ya sanduku lako la barua. Pia ndiye mtumaji chaguo-msingi.",
  "Wait for the template to load.": "Subiri kiolezo kipakie.",
  "Your mail server accepted the test email. Check the recipient's inbox and spam folder; acceptance does not guarantee delivery.":
    "Seva yako ya barua imekubali barua pepe ya majaribio. Angalia sanduku la barua la mpokeaji na folda ya spam; kukubaliwa hakuhakikishi kufika.",
  "Not needed for sending. Set it up later if you want this feature.":
    "Haihitajiki kwa kutuma. Iweke baadaye ukihitaji kipengele hiki.",
  "not in use": "haitumiki",
  // API docs page and Documentation link
  "Full API reference": "Marejeo kamili ya API",
  "API reference": "Marejeo ya API",
  Quickstart: "Anza haraka",
  Python: "Python",
  "PHP and Laravel": "PHP na Laravel",
  "SDKs and agent skill": "SDK na ujuzi wa wakala",
  Reference: "Marejeo",
  Documentation: "Nyaraka",
  "Every endpoint with its parameters, request fields, responses and error codes, and examples in curl, TypeScript, Python, PHP and Go. Generated from the same contract the server is tested against.":
    "Kila endpoint na vigezo vyake, sehemu za ombi, majibu na misimbo ya makosa, pamoja na mifano kwa curl, TypeScript, Python, PHP na Go. Imetengenezwa kutoka mkataba uleule ambao seva hujaribiwa dhidi yake.",
  "If you are not the owner, press here": "Kama wewe si mmiliki, bonyeza hapa",
  "This site is privately hosted": "Tovuti hii imepangishwa kwa faragha",
  "This installation of Njiwa Mail is self-hosted for its owner. Sign-in is only for that owner.":
    "Usakinishaji huu wa Njiwa Mail umepangishwa na mmiliki wake. Kuingia ni kwa mmiliki huyo tu.",
  "To run Njiwa Mail yourself, get it from GitHub and install it on your own server.":
    "Ili kuendesha Njiwa Mail mwenyewe, ipate kutoka GitHub na uisakinishe kwenye seva yako.",
  "Open the project on GitHub.": "Fungua mradi kwenye GitHub.",
  "Follow the install guide in the repository. A new installation asks you to create the first account on your server.":
    "Fuata mwongozo wa usakinishaji kwenye hazina. Usakinishaji mpya unakuomba kuunda akaunti ya kwanza kwenye seva yako.",
  "Open GitHub": "Fungua GitHub",
  "Contact the developer": "Wasiliana na msanidi",
  "Back to sign in": "Rudi kuingia",
  "Email the developer, or call the number below.":
    "Tuma barua pepe kwa msanidi, au piga nambari hapa chini.",
  Phone: "Simu",
  "Get Njiwa Mail": "Pata Njiwa Mail",
  // Workspace dual-pane sidebar & dashboard sections
  "Workspace sidebar": "Upau wa pembeni wa nafasi ya kazi",
  New: "Mpya",
  "Navigation made easy.": "Urambazaji umerahisishwa.",
  "Explore what's new": "Gundua kilicho kipya",
  "Add members": "Ongeza wanachama",
  Help: "Msaada",
  Docs: "Nyaraka",
  Suggestions: "Mapendekezo",
  "Verify sending domains and DNS records": "Thibitisha vikoa vya kutuma na rekodi za DNS",
  "Ask the AI Agent about live mail": "Muulize wakala wa AI kuhusu barua za moja kwa moja",
  "Invite or manage workspace members": "Alika au simamia wanachama wa nafasi ya kazi",
  "Active lifecycles": "Michakato hai",
  "Outbound delivery": "Utumaji wa barua",
  "submitted in 24h": "zilizotumwa kwa saa 24",
  "Inbox & replies": "Kikasha na majibu",
  "unread messages": "ujumbe ambao haujasomwa",
  "Webhooks & campaigns": "Webhooks na kampeni",
  "active campaigns": "kampeni hai",
  "On track": "Inaenda sawa",
  "At risk": "Hatarini",
  "Action queue": "Foleni ya hatua",
  "Review unread inbox messages": "Kagua ujumbe ambao haujasomwa kwenye kikasha",
  "Inspect queued and scheduled deliveries": "Kagua barua zilizo kwenye foleni na zilizopangwa",
  "Resolve failed webhook deliveries": "Tatua webhooks zilizoshindikana",
  "Check hard bounces and complaints": "Kagua barua zilizorudishwa na malalamiko",
  // Visual template studio
  "Add block": "Ongeza sehemu",
  "Add image": "Ongeza picha",
  "Add text": "Ongeza maandishi",
  "Alt text": "Maandishi mbadala",
  Background: "Mandharinyuma",
  Body: "Mwili",
  Border: "Mpaka",
  "Code view": "Mwonekano wa msimbo",
  Color: "Rangi",
  "Corner radius": "Mviringo wa kona",
  "Default sender cleared.": "Mtumaji chaguomsingi ameondolewa.",
  "Font size": "Ukubwa wa maandishi",
  Height: "Urefu",
  "Hide inspector": "Ficha kidhibiti",
  "Insert variable": "Weka kigeu",
  "Manage variables": "Simamia vigeu",
  Margin: "Nafasi ya nje",
  "More actions": "Vitendo zaidi",
  "No variables yet.": "Hakuna vigeu bado.",
  Padding: "Nafasi ya ndani",
  "Page style": "Mtindo wa ukurasa",
  "Pick a template": "Chagua kiolezo",
  "Press '/' for commands, or start typing…": "Bonyeza '/' kwa amri, au anza kuandika…",
  "Press '/' to add a block…": "Bonyeza '/' kuongeza sehemu…",
  "Preview rendered HTML and send a test email.":
    "Hakiki HTML iliyotolewa na tuma barua pepe ya majaribio.",
  "Project default sender": "Mtumaji chaguomsingi wa mradi",
  "Published versions never change; drafts can be updated until published.":
    "Matoleo yaliyochapishwa hayabadiliki; rasimu inaweza kusasishwa hadi itakapochapishwa.",
  "Search templates…": "Tafuta violezo…",
  "Sender saved": "Mtumaji amehifadhiwa",
  "Set image URL in the right panel": "Weka kiungo cha picha kwenye paneli ya kulia",
  "Short summary shown in inbox list…": "Muhtasari mfupi unaoonekana kwenye orodha ya kikasha…",
  "Show inspector": "Onyesha kidhibiti",
  "This language no longer matches the visual editor. Edit it in code view so those changes are kept.":
    "Lugha hii hailingani tena na kihariri cha kuona. Ihariri katika mwonekano wa msimbo ili mabadiliko hayo yabaki.",
  "Start from a clean layout and customize any block or style.":
    "Anza na mpangilio safi na ubadilishe sehemu au mtindo wowote.",
  "Upload HTML": "Pakia HTML",
  "Visual editor": "Kihariri cha kuona",
  Width: "Upana",
  "Write a subject line…": "Andika kichwa cha ujumbe…",
};

Object.assign(swExtra, swDns);
Object.assign(swExtra, swSetup);
Object.assign(swExtra, swTools);
Object.assign(swExtra, swForms);
Object.assign(swExtra, swChat);
Object.assign(swExtra, swMembers);
Object.assign(swExtra, swChatExtras);
Object.assign(swExtra, swFollowups);
Object.assign(swExtra, swReports);
Object.assign(swExtra, swAgent);
