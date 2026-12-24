/**
 * Antibadword Command
 * Hidden VCard Contact Preview
 * Bot Profile Thumbnail
 * Stylish Replies + Status Contact Card
 */

const axios = require('axios');
const database = require('../../database');

module.exports = {
  name: 'antibadword',
  aliases: ['antibad', 'nobadword'],
  category: 'admin',
  description: 'Configure antibadword protection (delete/kick/warn)',
  usage: '.antibadword <on/off/set/get>',
  groupOnly: true,
  adminOnly: true,
  botAdminNeeded: true,

  async execute(sock, msg, args, extra) {

    // ==============================
    // CONTACT CARD REPLY
    // ==============================

    const replyWithCard = async (text) => {

      const botNumber = sock.user.id
        .split(':')[0]
        .split('@')[0];

      const botJid = `${botNumber}@s.whatsapp.net`;

      const contactName =
        '⎯͢^᪲𝐒ʜꫝʜɪɴ 𝐑ꫝɴꫝ𐙚';

      // VCard
      const vcard = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${contactName}`,
        `N:${contactName};;;;`,
        `TEL;type=CELL;type=VOICE;waid=${botNumber}:+${botNumber}`,
        'END:VCARD'
      ].join('\n');

      // Bot Profile Thumbnail
      let jpegThumbnail;

      try {
        const ppUrl = await sock.profilePictureUrl(
          botJid,
          'image'
        );

        if (ppUrl) {
          const response = await axios.get(ppUrl, {
            responseType: 'arraybuffer',
            timeout: 10000
          });

          jpegThumbnail = Buffer.from(response.data);
        }
      } catch (e) {
        // Continue without thumbnail
      }

      // Hidden Contact Preview
      const quotedContact = {
        contactMessage: {
          displayName: contactName,
          vcard,
          ...(jpegThumbnail ? {
            jpegThumbnail
          } : {})
        }
      };

      return sock.sendMessage(extra.from, {
        text:
          `*—͞ꪜ𝐀ɴᴛɪʙᴀᴅᴡᴏʀᴅ🛡️ 𝐒ʏsᴛᴇᴍ✿*\n` +
          `${text}\n\n` +
          `*—͞ꪜ𝐗-𝐒ʜꫝʜɪɴ 𝐑ꫝɴꫝ💗✿*`,

        contextInfo: {
          stanzaId: `ANTIBADWORD-${Date.now()}`,
          participant: botJid,
          remoteJid: 'status@broadcast',
          quotedMessage: quotedContact
        }
      });
    };

    try {

      const settings = database.getGroupSettings(extra.from);
      const opt = args[0]?.toLowerCase();

      // ==============================
      // COMMAND MENU
      // ==============================

      if (!opt) {

        return replyWithCard(
          `*—͞ꪜ𝐂ᴏᴍᴍᴀɴᴅ 𝐌ᴇɴᴜ⚙️✿*\n` +
          `*—͞ꪜ.antibadword on 🟢✿*\n` +
          `*—͞ꪜ.antibadword off 🔴✿*\n` +
          `*—͞ꪜ.antibadword set delete | kick | warn ⚡✿*\n` +
          `*—͞ꪜ.antibadword get 📋✿*`
        );
      }

      // ==============================
      // ANTIBADWORD ON
      // ==============================

      if (opt === 'on') {

        if (settings.antibadword) {
          return replyWithCard(
            `*—͞ꪜ𝐀ɴᴛɪʙᴀᴅᴡᴏʀᴅ💚 𝐀ʟʀᴇᴀᴅʏ 𝐎ɴ✿*\n` +
            `*—͞ꪜ𝐒ᴛᴀᴛᴜs : 𝐎𝐍🟢✿*`
          );
        }

        database.updateGroupSettings(extra.from, {
          antibadword: true
        });

        return replyWithCard(
          `*—͞ꪜ𝐀ɴᴛɪʙᴀᴅᴡᴏʀᴅ✅ 𝐄ɴꫝʙʟᴇᴅ✿*\n` +
          `*—͞ꪜ𝐒ᴛᴀᴛᴜs : 𝐎𝐍🟢✿*`
        );
      }

      // ==============================
      // ANTIBADWORD OFF
      // ==============================

      if (opt === 'off') {

        database.updateGroupSettings(extra.from, {
          antibadword: false
        });

        return replyWithCard(
          `*—͞ꪜ𝐀ɴᴛɪʙᴀᴅᴡᴏʀᴅ❌ 𝐃ɪsᴀʙʟᴇᴅ✿*\n` +
          `*—͞ꪜ𝐒ᴛᴀᴛᴜs : 𝐎𝐅𝐅🔴✿*`
        );
      }

      // ==============================
      // SET ACTION
      // ==============================

      if (opt === 'set') {

        if (!args[1]) {
          return replyWithCard(
            `*—͞ꪜ𝐒ᴇᴛ 𝐀ᴄᴛɪᴏɴ⚙️✿*\n\n` +
            `*—͞ꪜ.antibadword set delete🗑️✿*\n` +
            `*—͞ꪜ.antibadword set kick🚫✿*\n` +
            `*—͞ꪜ.antibadword set warn⚠️✿*`
          );
        }

        const setAction = args[1].toLowerCase();

        if (!['delete', 'kick', 'warn'].includes(setAction)) {
          return replyWithCard(
            `*—͞ꪜ𝐈ɴᴠᴀʟɪᴅ 𝐀ᴄᴛɪᴏɴ❌✿*\n\n` +
            `*—͞ꪜ𝐂ʜᴏᴏsᴇ 𝐃ᴇʟᴇᴛᴇ, 𝐊ɪᴄᴋ ᴏʀ 𝐖ᴀʀɴ💡✿*`
          );
        }

        database.updateGroupSettings(extra.from, {
          antibadwordAction: setAction,
          antibadword: true
        });

        return replyWithCard(
          `*—͞ꪜ𝐀ᴄᴛɪᴏɴ✅ 𝐔ᴘᴅᴀᴛᴇᴅ✿*\n` +
          `*—͞ꪜ𝐍ᴇᴡ 𝐀ᴄᴛɪᴏɴ : ${setAction.toUpperCase()}🎯✿*`
        );
      }

      // ==============================
      // GET CONFIGURATION
      // ==============================

      if (opt === 'get') {

        const currentSettings =
          database.getGroupSettings(extra.from);

        const status = currentSettings.antibadword
          ? '𝐎𝐍🟢'
          : '𝐎𝐅𝐅🔴';

        const action =
          currentSettings.antibadwordAction || 'delete';

        return replyWithCard(
          `*—͞ꪜ𝐀ɴᴛɪʙᴀᴅᴡᴏʀᴅ 𝐂ᴏɴғɪɢᴜʀᴀᴛɪᴏɴ📋✿*\n` +
          `*—͞ꪜ𝐒ᴛᴀᴛᴜs : ${status}✿*\n` +
          `*—͞ꪜ𝐀ᴄᴛɪᴏɴ : ${action.toUpperCase()}⚡✿*`
        );
      }

      // ==============================
      // INVALID COMMAND
      // ==============================

      return replyWithCard(
        `*—͞ꪜ𝐈ɴᴠᴀʟɪᴅ 𝐂ᴏᴍᴍᴀɴᴅ❌✿*\n\n` +
        `*—͞ꪜ𝐔sᴀɢᴇ : .antibadword✿*`
      );

    } catch (error) {

      console.error('Antibadword Error:', error);

      try {
        return await replyWithCard(
          `*—͞ꪜ𝐀ɴᴛɪʙᴀᴅᴡᴏʀᴅ❌ 𝐄ʀʀᴏʀ✿*\n` +
          `*—͞ꪜ${error.message}⚠️✿*`
        );
      } catch (replyError) {

        console.error('Antibadword Reply Error:', replyError);

        return extra.reply(
          `❌ Antibadword Error: ${error.message}`
        );
      }
    }
  }
};
