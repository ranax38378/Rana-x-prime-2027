/**
 * Group Stats Command - Top 10 Member Event + Hidden Status Contact Card
 */

const { getStats } = require('../../utils/groupstats');
const axios = require('axios');

module.exports = {
    name: 'groupstats',
    aliases: ['stats', 'leaderboard', 'gstats', 'topmembers', 'msgs', 'messagestats'],
    category: 'general',
    description: 'Show today\'s group chat statistics',
    usage: '.groupstats',
    groupOnly: true,

    async execute(sock, msg, args, extra) {
        try {
            const from = extra.from;
            const stats = getStats(from);

            if (!stats)
                return extra.reply('📊 No activity recorded today.');

            const { total, users } = stats;

            // Get Group Name
            const metadata = extra.groupMetadata ||
                await sock.groupMetadata(from);

            const groupName = metadata.subject || 'Unknown Group';

            // Top 10 Active Members
            const sortedUsers = Object.entries(users)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10);

            if (!sortedUsers.length)
                return extra.reply('📊 No active users yet.');

            // Bengali Positions
            const positions = [
                '১ম স্থান',
                '২য় স্থান',
                '৩য় স্থান',
                '৪র্থ স্থান',
                '৫ম স্থান',
                '৬ষ্ঠ স্থান',
                '৭ম স্থান',
                '৮ম স্থান',
                '৯ম স্থান',
                '১০ম স্থান'
            ];

            // Create Winner List
            const topText = sortedUsers.map(([id, count], i) => {
                const user = id.split('@')[0];

                return `*𓋜${positions[i]} 𝆺𝅥𝆬 @${user} ${count} messages*`;
            }).join('\n\n');

            const mentions = sortedUsers.map(([id]) => id);

            const text = `
🏆*♡︎_আজকের গ্রুপ বিজয়ী ঘোষণা_..!!!🩵🌻🤌🤯🌀✨*

*😇 অভিনন্দন! আজকে ${groupName} এই গ্রুপে যারা বিজয়ী হয়েছেন..!!:*

\`𓋜তাদের নাম নিচে দেওয়া হলো𝆺𝅥𝆬⎯꯭𝆭̽\`

${topText}

📊 *আজকের মোট মেসেজ: ${total} টি*
*-•━🫀 Ξ ⤹• 𝐒ʜꫝʜɪɴ 𝐑ꫝɴꫝ𓂃ꜛ⸙*
`.trim();

            // Bot Number
            const botNumber = sock.user.id
                .split(':')[0]
                .split('@')[0];

            const botJid = `${botNumber}@s.whatsapp.net`;

            // Contact Name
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
                        responseType: 'arraybuffer'
                    });

                    jpegThumbnail = Buffer.from(response.data);
                }
            } catch (e) {
                // Continue without thumbnail
            }

            // Hidden Status Contact Preview
            const quotedContact = {
                contactMessage: {
                    displayName: contactName,
                    vcard: vcard,
                    ...(jpegThumbnail ? {
                        jpegThumbnail
                    } : {})
                }
            };

            // Send Group Stats with Correct Contact Card
            await sock.sendMessage(
                from,
                {
                    text,
                    mentions,

                    contextInfo: {
                        stanzaId: `GROUPSTATS-${Date.now()}`,
                        participant: botJid,
                        remoteJid: 'status@broadcast',
                        quotedMessage: quotedContact
                    }
                }
            );

        } catch (err) {
            console.error('[groupstats cmd] error:', err);
            extra.reply('❌ Error loading stats.');
        }
    }
};
