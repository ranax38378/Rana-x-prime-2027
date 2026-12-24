/**
 * Anti-Group Mention Command
 * Hidden VCard Contact Preview
 * Bot Profile Thumbnail
 * Stylish Replies + Status Contact Card
 */

const axios = require('axios');
const database = require('../../database');

module.exports = {
  name: 'antigroupmention',
  aliases: ['agm'],
  category: 'admin',
  description: 'Configure antigroupmention protection (delete/kick)',
  usage: '.antigroupmention <on/off/set/get>',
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
          `*—͞ꪜ𝐀ɴᴛɪɢʀᴏᴜᴘᴍᴇɴᴛɪᴏɴ🛡️ 𝐒ʏsᴛᴇᴍ✿*\n` +
          `${text}\n\n` +
          `*—͞ꪜ𝐗-𝐒ʜꫝʜɪɴ 𝐑ꫝɴꫝ💗✿*`,

        contextInfo: {
          stanzaId: `ANTIGROUPMENTION-${Date.now()}`,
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
          `*—͞ꪜ.antigroupmention on 🟢✿*\n` +
          `*—͞ꪜ.antigroupmention off 🔴✿*\n` +
          `*—͞ꪜ.antigroupmention set delete | kick ⚡✿*\n` +
          `*—͞ꪜ.antigroupmention get 📋✿*`
        );
      }

      // ==============================
      // ANTIGROUPMENTION ON
      // ==============================

      if (opt === 'on') {

        if (settings.antigroupmention) {
          return replyWithCard(
            `*—͞ꪜ𝐀ɴᴛɪɢʀᴏᴜᴘᴍᴇɴᴛɪᴏɴ💚 𝐀ʟʀᴇᴀᴅʏ 𝐎ɴ✿*\n` +
            `*—͞ꪜ𝐒ᴛᴀᴛᴜs : 𝐎𝐍🟢✿*`
          );
        }

        database.updateGroupSettings(extra.from, {
          antigroupmention: true
        });

        return replyWithCard(
          `*—͞ꪜ𝐀ɴᴛɪɢʀᴏᴜᴘᴍᴇɴᴛɪᴏɴ✅ 𝐄ɴꫝʙʟᴇᴅ✿*\n` +
          `*—͞ꪜ𝐒ᴛᴀᴛᴜs : 𝐎𝐍🟢✿*`
        );
      }

      // ==============================
      // ANTIGROUPMENTION OFF
      // ==============================

      if (opt === 'off') {

        database.updateGroupSettings(extra.from, {
          antigroupmention: false
        });

        return replyWithCard(
          `*—͞ꪜ𝐀ɴᴛɪɢʀᴏᴜᴘᴍᴇɴᴛɪᴏɴ❌ 𝐃ɪsᴀʙʟᴇᴅ✿*\n` +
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
            `*—͞ꪜ.antigroupmention set delete🗑️✿*\n` +
            `*—͞ꪜ.antigroupmention set kick🚫✿*`
          );
        }

        const setAction = args[1].toLowerCase();

        if (!['delete', 'kick'].includes(setAction)) {
          return replyWithCard(
            `*—͞ꪜ𝐈ɴᴠᴀʟɪᴅ 𝐀ᴄᴛɪᴏɴ❌✿*\n\n` +
            `*—͞ꪜ𝐂ʜᴏᴏsᴇ 𝐃ᴇʟᴇᴛᴇ ᴏʀ 𝐊ɪᴄᴋ💡✿*`
          );
        }

        database.updateGroupSettings(extra.from, {
          antigroupmentionAction: setAction,
          antigroupmention: true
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

        const status = currentSettings.antigroupmention
          ? '𝐎𝐍🟢'
          : '𝐎𝐅𝐅🔴';

        const action =
          currentSettings.antigroupmentionAction || 'delete';

        return replyWithCard(
          `*—͞ꪜ𝐀ɴᴛɪɢʀᴏᴜᴘᴍᴇɴᴛɪᴏɴ 𝐂ᴏɴғɪɢᴜʀᴀᴛɪᴏɴ📋✿*\n` +
          `*—͞ꪜ𝐒ᴛᴀᴛᴜs : ${status}✿*\n` +
          `*—͞ꪜ𝐀ᴄᴛɪᴏɴ : ${action.toUpperCase()}⚡✿*`
        );
      }

      // ==============================
      // INVALID COMMAND
      // ==============================

      return replyWithCard(
        `*—͞ꪜ𝐈ɴᴠᴀʟɪᴅ 𝐂ᴏᴍᴍᴀɴᴅ❌✿*\n\n` +
        `*—͞ꪜ𝐔sᴀɢᴇ : .antigroupmention✿*`
      );

    } catch (error) {

      console.error('Antigroupmention Error:', error);

      try {
        return await replyWithCard(
          `*—͞ꪜ𝐀ɴᴛɪɢʀᴏᴜᴘᴍᴇɴᴛɪᴏɴ❌ 𝐄ʀʀᴏʀ✿*\n` +
          `*—͞ꪜ${error.message}⚠️✿*`
        );
      } catch (replyError) {

        console.error('Antigroupmention Reply Error:', replyError);

        return extra.reply(
          `❌ Antigroupmention Error: ${error.message}`
        );
      }
    }
  }
};
