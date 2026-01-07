const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} = require("@whiskeysockets/baileys")
const linkPix = "00020126360014BR.GOV.BCB.PIX..."
const qrcode = require("qrcode-terminal")

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("auth")
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    auth: state,
    printQRInTerminal: true,
    browser: ["Bolos Bot", "Chrome", "1.0"]
  })

  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect } = update

    if (connection === "close") {
      const reason = lastDisconnect?.error?.output?.statusCode
      console.log("❌ Conexão fechada. Motivo:", reason)

      if (reason !== DisconnectReason.loggedOut) {
        startBot()
      } else {
        console.log("⚠️ Deslogado. Apague a pasta auth e conecte novamente.")
      }
    }

    if (connection === "open") {
      console.log("✅ Bot conectado com sucesso!")
    }
  })

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message || msg.key.fromMe) return

    const texto =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      ""

    const numero = msg.key.remoteJid

    if (texto.toLowerCase() === "oi") {
      await sock.sendMessage(numero, {
        text:
`🍰 *Bolos da Vovó* 🍰

1️⃣ Chocolate – R$40
2️⃣ Cenoura – R$35
3️⃣ Red Velvet – R$55

Digite o número do bolo`
      })
    }
  })
}


startBot()
