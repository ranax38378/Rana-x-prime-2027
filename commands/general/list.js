/**
 * List Command
 * Stylish Commands List
 * Shahin Rana Branding
 * Join Channel Button Only
 */

const config = require('../../config');
const { loadCommands } = require('../../utils/commandLoader');
const { sendButtons } = require('gifted-btns');

// Stylish font converter
function stylishText(text) {
  const normal = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const stylish = [
    ...'𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙',
    ...'𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳'
  ];

  return text.split('').map(char => {
    const index = normal.indexOf(char);
    return index !== -1 ? stylish[index] : char;
  }).join('');
}

module.exports = {
  name: 'list',
  aliases: [],
  description: 'List all commands with descriptions',
  usage: '.list',
  category: 'general',

  async execute(sock, msg, args, extra) {
    try {
      const prefix = config.prefix;
      const commands = loadCommands();
      const categories = {};

      // Group commands by category
      commands.forEach((cmd, name) => {
        if (cmd.name === name) {
          const category = (cmd.category || 'other').toLowerCase();

          if (!categories[category]) {
            categories[category] = [];
          }

          categories[category].push({
            name: cmd.name,
            aliases: cmd.aliases || [],
            description: cmd.description || ''
          });
        }
      });

      // Menu Header
      let menu = `*𓂃𝐒ʜꫝʜɪɴ 𝐑ꫝɴꫝ𐙚*\n`;
      menu += `*╭━━━━━━━━━━━━━━━━━━╮*\n`;
      menu += `*┃* ⚡ ${stylishText('Commands List')}\n`;
      menu += `*┃* 🔰 ${stylishText('Prefix')}: ${prefix}\n`;
      menu += `*╰━━━━━━━━━━━━━━━━━━╯*\n\n`;

      // Category Sorting
      const orderedCats = Object.keys(categories).sort();

      for (const cat of orderedCats) {
        menu += `*╭━━━『 📂 ${stylishText(cat.toUpperCase())} 』━━━*\n`;

        for (const entry of categories[cat]) {
          const commandName = stylishText(entry.name);
          const cmdList = [commandName, ...entry.aliases.map(stylishText)]
            .map(name => `${prefix}${name}`)
            .join(' | ');

          menu += `*┃* 𓆩 ${cmdList} 𓆪\n`;

          if (entry.description) {
            menu += `*┃*   ✧ ${entry.description}\n`;
          }
        }

        menu += `*╰━━━━━━━━━━━━━━━━━━╯*\n\n`;
      }

      menu = menu.trimEnd();

      // Send Menu
      await sendButtons(sock, extra.from, {
        title: '',
        text: menu,
        footer: `> *𓂃𝐒ʜꫝʜɪɴ 𝐑ꫝɴꫝ𐙚*`,
        buttons: [
          {
            name: 'cta_url',
            buttonParamsJson: JSON.stringify({
              display_text: 'Join Channel',
              url: 'https://whatsapp.com/channel/0029VbDb99r545uzXRmauV09'
            })
          }
        ]
      }, { quoted: msg });

    } catch (err) {
      console.error('list.js error:', err);
      await extra.reply('❌ Failed to load commands list.');
    }
  }
};
