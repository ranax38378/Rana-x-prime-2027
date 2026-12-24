/**
 * Antigroupstatus Command
 * Hidden Status VCard Contact Preview
 * Stylish One-Line Replies
 */

const axios = require('axios');
const database = require('../../database');
const groupStatusTracker = require('../../utils/groupStatusTracker');

module.exports = {
    name: 'antigroupstatus',
    aliases: ['antigstatus', 'ags'],
    category: 'admin',
    description: 'Block group status posts (delete/kick)',
    usage: '.antigroupstatus <on/off/set/get>',
    groupOnly: true,
    adminOnly: true,
    botAdminNeeded: true,

    async execute(sock, msg, args, extra) {
        try {
            // BOT NUMBER
            const botNumber = sock.user.id
                .split(':')[0]
                .split('@')[0];

            const botJid = `${botNumber}@s.whatsapp.net`;

            // CONTACT NAME
            const contactName = '⎯͢^᪲𝐒ʜꫝʜɪɴ 𝐑ꫝɴꫝ𐙚';

            // VCARD
            const vcard = [
                'BEGIN:VCARD',
                'VERSION:3.0',
                `FN:${contactName}`,
                `N:${contactName};;;;`,
                `TEL;type=CELL;type=VOICE;waid=${botNumber}:+${botNumber}`,
                'END:VCARD'
            ].join('\n');

            // BOT PROFILE THUMBNAIL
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

            // HIDDEN STATUS CONTACT PREVIEW
            const quotedContact = {
                contactMessage: {
                    displayName: contactName,
                    vcard,
                    ...(jpegThumbnail ? { jpegThumbnail } : {})
                }
            };

            // REPLY WITH STATUS CONTACT CARD
            const replyWithCard = async (text) => {
                return sock.sendMessage(extra.from, {
                    text,
                    contextInfo: {
                        stanzaId: `AGS-${Date.now()}`,
                        participant: botJid,
                        remoteJid: 'status@broadcast',
                        quotedMessage: quotedContact
                    }
                });
            };

            const command = args[0]?.toLowerCase();
            const settings = database.getGroupSettings(extra.from);

            // DELETE GROUP STATUS
            const ctx = msg.message?.extendedTextMessage?.contextInfo;

            if (!command && ctx?.stanzaId && ctx?.participant) {
                const known = groupStatusTracker.list(extra.from)
                    .find((e) => e.key.id === ctx.stanzaId);

                const target = known || {
                    key: {
                        remoteJid: extra.from,
                        fromMe: false,
                        id: ctx.stanzaId,
                        participant: ctx.participant
                    }
                };

                const deleted = sock.revokeGroupStatus
                    ? await sock.revokeGroupStatus(extra.from, target)
                    : false;

                if (deleted) {
                    groupStatusTracker.remove(extra.from, [ctx.stanzaId]);

                    return replyWithCard(
                        '✅*𝐆ʀᴏᴜᴘ sᴛᴀᴛᴜs ʜꫝs ʙᴇᴇɴ 𝐃ᴇʟᴇᴛᴇᴅ sᴜᴄᴄᴇssғᴜʟʟʏ*'
                    );
                }

                return replyWithCard(
                    '❌*𝐆ʀᴏᴜᴘ sᴛᴀᴛᴜs 𝐃ᴇʟᴇᴛᴇ ғꫝɪʟᴇᴅ*'
                );
            }

            // SHOW SETTINGS
            if (!command) {
                const status = settings?.antigroupstatus
                    ? '𝐎ɴ 🟢'
                    : '𝐎ꜰꜰ 🔴';

                const action = settings?.antigroupstatusAction || 'delete';

                return replyWithCard(
                    `📋*𝐀ɴᴛɪɢʀᴏᴜᴘsᴛᴀᴛᴜs: ${status} | 𝐀ᴄᴛɪᴏɴ: ${action} | 𝐔sᴀɢᴇ: .antigroupstatus on/off/set/get*`
                );
            }

            // ENABLE
            if (['on', 'enable'].includes(command)) {
                if (settings?.antigroupstatus) {
                    return replyWithCard(
                        '⚠️*𝐀ɴᴛɪɢʀᴏᴜᴘsᴛᴀᴛᴜs ɪs ᴀʟʀᴇᴀᴅʏ 𝐎ɴ*'
                    );
                }

                database.updateGroupSettings(extra.from, {
                    antigroupstatus: true
                });

                return replyWithCard(
                    '✅*𝐀ɴᴛɪɢʀᴏᴜᴘsᴛᴀᴛᴜs ʜꫝs ʙᴇᴇɴ ᴛᴜʀɴᴇᴅ 𝐎ɴ*'
                );
            }

            // DISABLE
            if (['off', 'disable'].includes(command)) {
                if (!settings?.antigroupstatus) {
                    return replyWithCard(
                        '⚠️*𝐀ɴᴛɪɢʀᴏᴜᴘsᴛᴀᴛᴜs ɪs ᴀʟʀᴇᴀᴅʏ 𝐎ꜰꜰ*'
                    );
                }

                database.updateGroupSettings(extra.from, {
                    antigroupstatus: false
                });

                return replyWithCard(
                    '❌*𝐀ɴᴛɪɢʀᴏᴜᴘsᴛᴀᴛᴜs ʜꫝs ʙᴇᴇɴ ᴛᴜʀɴᴇᴅ 𝐎ꜰꜰ*'
                );
            }

            // SET ACTION
            if (command === 'set') {
                const setAction = args[1]?.toLowerCase();

                if (!setAction) {
                    return replyWithCard(
                        '⚠️*𝐔sᴀɢᴇ: .antigroupstatus set <delete/kick>*'
                    );
                }

                if (!['delete', 'kick'].includes(setAction)) {
                    return replyWithCard(
                        '❌*𝐈ɴᴠꫝʟɪᴅ 𝐀ᴄᴛɪᴏɴ | 𝐔sᴇ: delete/kick*'
                    );
                }

                database.updateGroupSettings(extra.from, {
                    antigroupstatusAction: setAction,
                    antigroupstatus: true
                });

                return replyWithCard(
                    `✅*𝐀ɴᴛɪɢʀᴏᴜᴘsᴛᴀᴛᴜs 𝐀ᴄᴛɪᴏɴ sᴇᴛ ᴛᴏ ${setAction.toUpperCase()}*`
                );
            }

            // GET SETTINGS
            if (command === 'get') {
                const currentSettings = database.getGroupSettings(extra.from);

                const status = currentSettings?.antigroupstatus
                    ? '𝐎ɴ 🟢'
                    : '𝐎ꜰꜰ 🔴';

                const action = currentSettings?.antigroupstatusAction || 'delete';

                return replyWithCard(
                    `📋*𝐀ɴᴛɪɢʀᴏᴜᴘsᴛᴀᴛᴜs: ${status} | 𝐀ᴄᴛɪᴏɴ: ${action}*`
                );
            }

            // INVALID COMMAND
            return replyWithCard(
                '⚠️*𝐔sᴀɢᴇ: .antigroupstatus <on/off/set/get>*'
            );

        } catch (error) {
            console.error('Antigroupstatus Error:', error);

            try {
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
                            responseType: 'arraybuffer',
                            timeout: 10000
                        });

                        jpegThumbnail = Buffer.from(response.data);
                    }
                } catch (e) {}

                await sock.sendMessage(extra.from, {
                    text: '❌*𝐀ɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ɪɴ 𝐀ɴᴛɪɢʀᴏᴜᴘsᴛᴀᴛᴜs*',
                    contextInfo: {
                        stanzaId: `AGS-ERROR-${Date.now()}`,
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
            } catch (replyError) {
                console.error('Antigroupstatus Reply Error:', replyError);
                await extra.reply('❌ Antigroupstatus Error: ' + error.message);
            }
        }
    }
};
