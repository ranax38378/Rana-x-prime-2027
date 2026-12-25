/**
 * Unmute Command - Open group (all members can send)
 * Shahin Rana Contact Card + Styled Messages
 */

const axios = require('axios');

module.exports = {
  name: 'unmute',
  aliases: ['open', 'opengroup'],
  category: 'admin',
  description: 'Open group (all members can send messages)',
  usage: '.unmute',
  groupOnly: true,
  adminOnly: true,
  botAdminNeeded: true,

  async execute(sock, msg, args, extra) {
    try {
      const chatId = extra.from;

      // ==============================
      // SHAHIN RANA CONTACT CARD
      // ==============================

      const botNumber = sock.user.id
        .split(':')[0]
        .split('@')[0];

      const botJid = `${botNumber}@s.whatsapp.net`;

      const contactName = '⎯͢^᪲𝐒ʜꫝʜɪɴ 𝐑ꫝɴꫝ𐙚';

      const vcard = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${contactName}`,
        `N:${contactName};;;;`,
        `TEL;type=CELL;type=VOICE;waid=${botNumber}:+${botNumber}`,
        'END:VCARD'
      ].join('\n');

      let jpegThumbnail;

      try {
        const ppUrl = await sock.profilePictureUrl(botJid, 'image');

        if (ppUrl) {
          const response = await axios.get(ppUrl, {
            responseType: 'arraybuffer'
          });

          jpegThumbnail = Buffer.from(response.data);
        }
      } catch (e) {
        console.log('[Unmute] Profile picture unavailable');
      }

      const replyWithCard = async (text) => {
        return sock.sendMessage(chatId, {
          text,
          contextInfo: {
            stanzaId: `SHAHIN-${Date.now()}`,
            participant: botJid,
            remoteJid: 'status@broadcast',
            quotedMessage: {
              contactMessage: {
                displayName: contactName,
                vcard,
                ...(jpegThumbnail ? { jpegThumbnail } : {})
              }
            }
          }
        });
      };

      // ==============================
      // FIRST MESSAGE
      // ==============================

      await replyWithCard(
        '🔓 *ᴏᴋ ʙoss -গ্রুপ খুলে দিলাম .. ✨🤍*'
      );

      // ==============================
      // OPEN GROUP
      // ==============================

      await sock.groupSettingUpdate(chatId, 'not_announcement');

      // ==============================
      // FINAL SUCCESS MESSAGE
      // ==============================

      await replyWithCard(
`*—𝐀ꜱꜱʟꫝᴍᴜꫝʟꫝɪᴋᴜᴍ ᴇᴠᴇʀʏᴏɴᴇ🤍*

— *𝐆ᴏʀᴜᴩ 𝐎ᴘᴇɴ*!¡

*— 𝐍ᴏᴡ 𝐀ʟʟ 𝐌ᴇᴍʙᴇʀꜱ 𝐂ᴀɴ 𝐒ᴇɴᴅ 𝐌ᴇꜱꜱᴀɢᴇꜱ!¡❤️‍🩹*

*— 𝐇ᴀᴠᴇ 𝐀 𝐍ɪᴄᴇ 𝐓ɪᴍᴇ:)🎀🌼*

*⎯꯭𝆭̽🫀᭡᪳𝐗-𝐒ʜꫝʜɪɴ 𝐑ꫝɴꫝ 𝆺𝅥𝆬⎯꯭𝆭̽💗*`
      );

    } catch (error) {
      console.error('unmute command error:', error);

      await extra.reply(
`*⎯꯭𝆭̽🌸᭡᪳❌ 𝐆ʀᴏᴜᴘ 𝐎ᴘᴇɴ 𝐅ꫝɪʟᴇᴅ! 𝆺𝅥𝆬⎯꯭𝆭̽🤍*

*⎯꯭𝆭̽🌸᭡᪳𝐄ʀʀᴏʀ : ${error.message} 𝆺𝅥𝆬⎯꯭𝆭̽🤍*

*⎯꯭𝆭̽🌸᭡᪳𝐂ʜᴇᴄᴋ 𝐁ᴏᴛ 𝐀ᴅᴍɪɴ 𝐏ᴇʀᴍɪssɪᴏɴ. 𝆺𝅥𝆬⎯꯭𝆭̽🤍*

*⎯꯭𝆭̽🫀᭡᪳𝐗-𝐒ʜꫝʜɪɴ 𝐑ꫝɴꫝ 𝆺𝅥𝆬⎯꯭𝆭̽💗*`
      );
    }
  }
};
