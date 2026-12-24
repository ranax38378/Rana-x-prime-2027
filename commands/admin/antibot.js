/**
 * Antibot Command
 * Hidden VCard Contact Preview
 * Profile Thumbnail + Custom Stylish Replies
 */

const axios = require('axios');
const database = require('../../database');
const config = require('../../config');

module.exports = {
    name: 'antibot',
    aliases: ['nobot'],
    category: 'admin',
    description: 'Kick/warn other Baileys bots',
    usage: '.antibot <on/off/set/get>',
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

            const vcard = [
                'BEGIN:VCARD',
                'VERSION:3.0',
                `FN:${contactName}`,
                `N:${contactName};;;;`,
                `TEL;type=CELL;type=VOICE;waid=${botNumber}:+${botNumber}`,
                'END:VCARD'
            ].join('\n');

            // Profile Thumbnail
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
            } catch (e) {}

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
                    `*—͞ꪜ𝐀ɴᴛɪʙᴏᴛ🛡️ 𝐒ʏsᴛᴇᴍ✿*\n` +
                    `${text}\n\n` +
                    `*—͞ꪜ𝐗-𝐒ʜꫝʜɪɴ 𝐑ꫝɴꫝ💗✿*`,

                contextInfo: {
                    stanzaId: `ANTIBOT-${Date.now()}`,
                    participant: botJid,
                    remoteJid: 'status@broadcast',
                    quotedMessage: quotedContact
                }
            });
        };

        try {

            const p = config.prefix;
            const settings = database.getGroupSettings(extra.from);

            const opt = args[0]?.toLowerCase();

            // ==============================
            // COMMAND MENU
            // ==============================

            if (!opt) {

                return sock.sendMessage(extra.from, {
                    text:
                        `*—͞ꪜ𝐂ᴏᴍᴍᴀɴᴅ 𝐌ᴇɴᴜ⚙️✿*\n` +
                        `*—͞ꪜ${p}antibot on 🟢✿*\n` +
                        `*—͞ꪜ${p}antibot off 🔴✿*\n` +
                        `*—͞ꪜ${p}antibot set warn | kick ⚡✿*\n` +
                        `*—͞ꪜ${p}antibot get 📋✿*\n\n` +
                        `*—͞ꪜ𝐗-𝐒ʜꫝʜɪɴ 𝐑ꫝɴꫝ💗✿*`,

                    contextInfo: await (async () => {
                        const botNumber = sock.user.id
                            .split(':')[0]
                            .split('@')[0];

                        const botJid = `${botNumber}@s.whatsapp.net`;

                        const contactName =
                            '⎯͢^᪲𝐒ʜꫝʜɪɴ 𝐑ꫝɴꫝ𐙚';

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
                            const ppUrl = await sock.profilePictureUrl(
                                botJid, 'image'
                            );

                            const response = await axios.get(ppUrl, {
                                responseType: 'arraybuffer',
                                timeout: 10000
                            });

                            jpegThumbnail = Buffer.from(response.data);
                        } catch (e) {}

                        return {
                            stanzaId: `ANTIBOT-${Date.now()}`,
                            participant: botJid,
                            remoteJid: 'status@broadcast',
                            quotedMessage: {
                                contactMessage: {
                                    displayName: contactName,
                                    vcard,
                                    ...(jpegThumbnail ? {
                                        jpegThumbnail
                                    } : {})
                                }
                            }
                        };
                    })()
                });
            }

            // ==============================
            // ANTIBOT ON
            // ==============================

            if (opt === 'on') {

                database.updateGroupSettings(extra.from, {
                    antibot: true
                });

                return replyWithCard(
                    `*—͞ꪜ𝐀ɴᴛɪʙᴏᴛ✅ 𝐄ɴꫝʙʟᴇᴅ✿*\n` +
                    `*—͞ꪜ𝐒ᴛᴀᴛᴜs : 𝐎𝐍🟢✿*`
                );
            }

            // ==============================
            // ANTIBOT OFF
            // ==============================

            if (opt === 'off') {

                database.updateGroupSettings(extra.from, {
                    antibot: false
                });

                return replyWithCard(
                    `*—͞ꪜ𝐀ɴᴛɪʙᴏᴛ❌ 𝐃ɪsᴀʙʟᴇᴅ✿*\n` +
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
                        `*—͞ꪜ${p}antibot set warn✿*\n` +
                        `*—͞ꪜ${p}antibot set kick✿*`
                    );
                }

                const setAction = args[1].toLowerCase();

                if (!['warn', 'kick'].includes(setAction)) {
                    return replyWithCard(
                        `*—͞ꪜ𝐈ɴᴠᴀʟɪᴅ 𝐀ᴄᴛɪᴏɴ❌✿*\n\n` +
                        `*—͞ꪜ𝐂ʜᴏᴏsᴇ 𝐖ᴀʀɴ ᴏʀ 𝐊ɪᴄᴋ✿*`
                    );
                }

                database.updateGroupSettings(extra.from, {
                    antibotAction: setAction,
                    antibot: true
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

                const status = settings.antibot
                    ? '𝐎𝐍🟢'
                    : '𝐎𝐅𝐅🔴';

                const action = settings.antibotAction || 'warn';

                return replyWithCard(
                    `*—͞ꪜ𝐀ɴᴛɪʙᴏᴛ 𝐂ᴏɴғɪɢᴜʀᴀᴛɪᴏɴ📋✿*\n` +
                    `*—͞ꪜ𝐒ᴛᴀᴛᴜs : ${status}✿*\n` +
                    `*—͞ꪜ𝐀ᴄᴛɪᴏɴ : ${action.toUpperCase()}⚡✿*`
                );
            }

            // ==============================
            // INVALID COMMAND
            // ==============================

            return replyWithCard(
                `*—͞ꪜ𝐈ɴᴠᴀʟɪᴅ 𝐂ᴏᴍᴍᴀɴᴅ❌✿*\n\n` +
                `*—͞ꪜ𝐔sᴀɢᴇ : ${p}antibot✿*`
            );

        } catch (error) {

            console.error('Antibot Error:', error);

            try {
                return await replyWithCard(
                    `*—͞ꪜ𝐀ɴᴛɪʙᴏᴛ❌ 𝐄ʀʀᴏʀ✿*\n` +
                    `*—͞ꪜ${error.message}⚠️✿*`
                );
            } catch (replyError) {
                console.error('Antibot Reply Error:', replyError);
                return extra.reply(`❌ Antibot Error: ${error.message}`);
            }
        }
    }
};
