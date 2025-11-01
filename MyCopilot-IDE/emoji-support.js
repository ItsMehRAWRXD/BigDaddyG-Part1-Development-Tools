/**
 * Complete Emoji Support for AI Assistant
 * Emoji picker, autocomplete, rendering, and shortcuts
 */

class EmojiSupport {
    constructor() {
        this.emojis = this.loadEmojiDatabase();
        this.recentEmojis = this.loadRecentEmojis();
        this.frequentEmojis = this.loadFrequentEmojis();
        this.emojiMap = this.createEmojiShortcutMap();
        this.pickerOpen = false;
    }

    loadEmojiDatabase() {
        return {
            'smileys': {
                name: 'Smileys & Emotion',
                icon: '😀',
                emojis: [
                    { emoji: '😀', name: 'grinning face', keywords: ['smile', 'happy'] },
                    { emoji: '😃', name: 'grinning face with big eyes', keywords: ['smile', 'happy'] },
                    { emoji: '😄', name: 'grinning face with smiling eyes', keywords: ['smile', 'happy'] },
                    { emoji: '😁', name: 'beaming face with smiling eyes', keywords: ['smile', 'happy'] },
                    { emoji: '😆', name: 'grinning squinting face', keywords: ['laugh', 'happy'] },
                    { emoji: '😅', name: 'grinning face with sweat', keywords: ['laugh', 'happy', 'nervous'] },
                    { emoji: '🤣', name: 'rolling on the floor laughing', keywords: ['laugh', 'lol', 'rofl'] },
                    { emoji: '😂', name: 'face with tears of joy', keywords: ['laugh', 'lol', 'cry'] },
                    { emoji: '🙂', name: 'slightly smiling face', keywords: ['smile'] },
                    { emoji: '🙃', name: 'upside-down face', keywords: ['silly'] },
                    { emoji: '😉', name: 'winking face', keywords: ['wink'] },
                    { emoji: '😊', name: 'smiling face with smiling eyes', keywords: ['smile', 'happy'] },
                    { emoji: '😇', name: 'smiling face with halo', keywords: ['angel', 'innocent'] },
                    { emoji: '🥰', name: 'smiling face with hearts', keywords: ['love', 'crush'] },
                    { emoji: '😍', name: 'smiling face with heart-eyes', keywords: ['love', 'crush'] },
                    { emoji: '🤩', name: 'star-struck', keywords: ['excited', 'amazed'] },
                    { emoji: '😘', name: 'face blowing a kiss', keywords: ['kiss', 'love'] },
                    { emoji: '😗', name: 'kissing face', keywords: ['kiss'] },
                    { emoji: '😚', name: 'kissing face with closed eyes', keywords: ['kiss'] },
                    { emoji: '😙', name: 'kissing face with smiling eyes', keywords: ['kiss'] },
                    { emoji: '🥲', name: 'smiling face with tear', keywords: ['sad', 'happy'] },
                    { emoji: '😋', name: 'face savoring food', keywords: ['yum', 'delicious'] },
                    { emoji: '😛', name: 'face with tongue', keywords: ['tongue'] },
                    { emoji: '😜', name: 'winking face with tongue', keywords: ['tongue', 'wink'] },
                    { emoji: '🤪', name: 'zany face', keywords: ['crazy', 'wild'] },
                    { emoji: '😝', name: 'squinting face with tongue', keywords: ['tongue'] },
                    { emoji: '🤑', name: 'money-mouth face', keywords: ['money', 'rich'] },
                    { emoji: '🤗', name: 'smiling face with open hands', keywords: ['hug'] },
                    { emoji: '🤭', name: 'face with hand over mouth', keywords: ['oops', 'surprise'] },
                    { emoji: '🤫', name: 'shushing face', keywords: ['quiet', 'shh'] },
                    { emoji: '🤔', name: 'thinking face', keywords: ['think', 'hmm'] },
                    { emoji: '🤐', name: 'zipper-mouth face', keywords: ['quiet', 'secret'] },
                    { emoji: '🤨', name: 'face with raised eyebrow', keywords: ['suspicious', 'skeptical'] },
                    { emoji: '😐', name: 'neutral face', keywords: ['meh', 'neutral'] },
                    { emoji: '😑', name: 'expressionless face', keywords: ['blank', 'neutral'] },
                    { emoji: '😶', name: 'face without mouth', keywords: ['silent', 'speechless'] },
                    { emoji: '😏', name: 'smirking face', keywords: ['smirk'] },
                    { emoji: '😒', name: 'unamused face', keywords: ['annoyed', 'meh'] },
                    { emoji: '🙄', name: 'face with rolling eyes', keywords: ['annoyed', 'whatever'] },
                    { emoji: '😬', name: 'grimacing face', keywords: ['awkward', 'oops'] },
                    { emoji: '🤥', name: 'lying face', keywords: ['lie', 'pinocchio'] },
                    { emoji: '😌', name: 'relieved face', keywords: ['relief', 'calm'] },
                    { emoji: '😔', name: 'pensive face', keywords: ['sad', 'thoughtful'] },
                    { emoji: '😪', name: 'sleepy face', keywords: ['tired', 'sleep'] },
                    { emoji: '🤤', name: 'drooling face', keywords: ['drool', 'hungry'] },
                    { emoji: '😴', name: 'sleeping face', keywords: ['sleep', 'zzz'] },
                    { emoji: '😷', name: 'face with medical mask', keywords: ['sick', 'mask'] },
                    { emoji: '🤒', name: 'face with thermometer', keywords: ['sick', 'ill'] },
                    { emoji: '🤕', name: 'face with head-bandage', keywords: ['hurt', 'injured'] },
                    { emoji: '🤢', name: 'nauseated face', keywords: ['sick', 'gross'] },
                    { emoji: '🤮', name: 'face vomiting', keywords: ['sick', 'puke'] },
                    { emoji: '🤧', name: 'sneezing face', keywords: ['sick', 'sneeze'] },
                    { emoji: '🥵', name: 'hot face', keywords: ['hot', 'sweat'] },
                    { emoji: '🥶', name: 'cold face', keywords: ['cold', 'freezing'] },
                    { emoji: '😵', name: 'dizzy face', keywords: ['dizzy', 'confused'] },
                    { emoji: '🤯', name: 'exploding head', keywords: ['mind blown', 'shocked'] },
                    { emoji: '😳', name: 'flushed face', keywords: ['embarrassed', 'shy'] },
                    { emoji: '🥺', name: 'pleading face', keywords: ['please', 'puppy eyes'] },
                    { emoji: '😦', name: 'frowning face with open mouth', keywords: ['shocked', 'surprised'] },
                    { emoji: '😧', name: 'anguished face', keywords: ['worried', 'anxious'] },
                    { emoji: '😨', name: 'fearful face', keywords: ['scared', 'fear'] },
                    { emoji: '😰', name: 'anxious face with sweat', keywords: ['nervous', 'worried'] },
                    { emoji: '😥', name: 'sad but relieved face', keywords: ['sad', 'phew'] },
                    { emoji: '😢', name: 'crying face', keywords: ['sad', 'cry'] },
                    { emoji: '😭', name: 'loudly crying face', keywords: ['cry', 'sob'] },
                    { emoji: '😱', name: 'face screaming in fear', keywords: ['scared', 'scream'] },
                    { emoji: '😖', name: 'confounded face', keywords: ['frustrated', 'confused'] },
                    { emoji: '😣', name: 'persevering face', keywords: ['struggle', 'persevere'] },
                    { emoji: '😞', name: 'disappointed face', keywords: ['sad', 'disappointed'] },
                    { emoji: '😓', name: 'downcast face with sweat', keywords: ['sad', 'tired'] },
                    { emoji: '😩', name: 'weary face', keywords: ['tired', 'exhausted'] },
                    { emoji: '😫', name: 'tired face', keywords: ['tired', 'exhausted'] },
                    { emoji: '🥱', name: 'yawning face', keywords: ['tired', 'bored'] },
                    { emoji: '😤', name: 'face with steam from nose', keywords: ['frustrated', 'angry'] },
                    { emoji: '😡', name: 'pouting face', keywords: ['angry', 'mad'] },
                    { emoji: '😠', name: 'angry face', keywords: ['angry', 'mad'] },
                    { emoji: '🤬', name: 'face with symbols on mouth', keywords: ['cursing', 'angry'] },
                    { emoji: '👿', name: 'angry face with horns', keywords: ['devil', 'evil'] },
                    { emoji: '💀', name: 'skull', keywords: ['death', 'dead'] },
                    { emoji: '☠️', name: 'skull and crossbones', keywords: ['death', 'danger'] }
                ]
            },
            'gestures': {
                name: 'Hand Gestures',
                icon: '👍',
                emojis: [
                    { emoji: '👋', name: 'waving hand', keywords: ['wave', 'hello', 'bye'] },
                    { emoji: '🤚', name: 'raised back of hand', keywords: ['hand'] },
                    { emoji: '🖐️', name: 'hand with fingers splayed', keywords: ['hand', 'five'] },
                    { emoji: '✋', name: 'raised hand', keywords: ['hand', 'stop'] },
                    { emoji: '🖖', name: 'vulcan salute', keywords: ['spock', 'star trek'] },
                    { emoji: '👌', name: 'OK hand', keywords: ['ok', 'okay'] },
                    { emoji: '🤌', name: 'pinched fingers', keywords: ['italian', 'gesture'] },
                    { emoji: '🤏', name: 'pinching hand', keywords: ['small', 'tiny'] },
                    { emoji: '✌️', name: 'victory hand', keywords: ['peace', 'victory'] },
                    { emoji: '🤞', name: 'crossed fingers', keywords: ['luck', 'hope'] },
                    { emoji: '🤟', name: 'love-you gesture', keywords: ['love', 'rock'] },
                    { emoji: '🤘', name: 'sign of the horns', keywords: ['rock', 'metal'] },
                    { emoji: '🤙', name: 'call me hand', keywords: ['call', 'phone'] },
                    { emoji: '👈', name: 'backhand index pointing left', keywords: ['left', 'point'] },
                    { emoji: '👉', name: 'backhand index pointing right', keywords: ['right', 'point'] },
                    { emoji: '👆', name: 'backhand index pointing up', keywords: ['up', 'point'] },
                    { emoji: '🖕', name: 'middle finger', keywords: ['rude', 'flip off'] },
                    { emoji: '👇', name: 'backhand index pointing down', keywords: ['down', 'point'] },
                    { emoji: '☝️', name: 'index pointing up', keywords: ['up', 'point', 'one'] },
                    { emoji: '👍', name: 'thumbs up', keywords: ['like', 'approve', 'yes'] },
                    { emoji: '👎', name: 'thumbs down', keywords: ['dislike', 'no'] },
                    { emoji: '✊', name: 'raised fist', keywords: ['fist', 'power'] },
                    { emoji: '👊', name: 'oncoming fist', keywords: ['fist', 'bump'] },
                    { emoji: '🤛', name: 'left-facing fist', keywords: ['fist', 'punch'] },
                    { emoji: '🤜', name: 'right-facing fist', keywords: ['fist', 'punch'] },
                    { emoji: '👏', name: 'clapping hands', keywords: ['clap', 'applause'] },
                    { emoji: '🙌', name: 'raising hands', keywords: ['celebrate', 'yay'] },
                    { emoji: '👐', name: 'open hands', keywords: ['hands', 'open'] },
                    { emoji: '🤲', name: 'palms up together', keywords: ['prayer', 'hope'] },
                    { emoji: '🤝', name: 'handshake', keywords: ['deal', 'agreement'] },
                    { emoji: '🙏', name: 'folded hands', keywords: ['pray', 'thanks', 'please'] },
                    { emoji: '✍️', name: 'writing hand', keywords: ['write', 'pencil'] },
                    { emoji: '💅', name: 'nail polish', keywords: ['nails', 'polish'] },
                    { emoji: '🤳', name: 'selfie', keywords: ['selfie', 'photo'] },
                    { emoji: '💪', name: 'flexed biceps', keywords: ['strong', 'muscle'] }
                ]
            },
            'coding': {
                name: 'Coding & Tech',
                icon: '💻',
                emojis: [
                    { emoji: '💻', name: 'laptop', keywords: ['computer', 'laptop', 'code'] },
                    { emoji: '🖥️', name: 'desktop computer', keywords: ['computer', 'desktop'] },
                    { emoji: '⌨️', name: 'keyboard', keywords: ['keyboard', 'type'] },
                    { emoji: '🖱️', name: 'computer mouse', keywords: ['mouse', 'click'] },
                    { emoji: '🖨️', name: 'printer', keywords: ['printer', 'print'] },
                    { emoji: '📱', name: 'mobile phone', keywords: ['phone', 'mobile'] },
                    { emoji: '💾', name: 'floppy disk', keywords: ['save', 'disk'] },
                    { emoji: '💿', name: 'optical disk', keywords: ['cd', 'disk'] },
                    { emoji: '📀', name: 'dvd', keywords: ['dvd', 'disk'] },
                    { emoji: '🧮', name: 'abacus', keywords: ['calculate', 'math'] },
                    { emoji: '🔋', name: 'battery', keywords: ['battery', 'power'] },
                    { emoji: '🔌', name: 'electric plug', keywords: ['plug', 'power'] },
                    { emoji: '💡', name: 'light bulb', keywords: ['idea', 'light'] },
                    { emoji: '🔦', name: 'flashlight', keywords: ['light', 'flashlight'] },
                    { emoji: '🕯️', name: 'candle', keywords: ['candle', 'light'] },
                    { emoji: '🧪', name: 'test tube', keywords: ['science', 'experiment'] },
                    { emoji: '🔬', name: 'microscope', keywords: ['science', 'microscope'] },
                    { emoji: '🔭', name: 'telescope', keywords: ['space', 'telescope'] },
                    { emoji: '📡', name: 'satellite antenna', keywords: ['satellite', 'signal'] },
                    { emoji: '🛰️', name: 'satellite', keywords: ['satellite', 'space'] },
                    { emoji: '🚀', name: 'rocket', keywords: ['rocket', 'launch', 'deploy'] },
                    { emoji: '🛸', name: 'flying saucer', keywords: ['ufo', 'alien'] },
                    { emoji: '⚙️', name: 'gear', keywords: ['settings', 'gear'] },
                    { emoji: '🔧', name: 'wrench', keywords: ['tool', 'fix'] },
                    { emoji: '🔨', name: 'hammer', keywords: ['tool', 'build'] },
                    { emoji: '⚒️', name: 'hammer and pick', keywords: ['tools', 'build'] },
                    { emoji: '🛠️', name: 'hammer and wrench', keywords: ['tools', 'fix'] },
                    { emoji: '⚡', name: 'high voltage', keywords: ['lightning', 'fast', 'power'] },
                    { emoji: '🔥', name: 'fire', keywords: ['fire', 'hot', 'lit'] },
                    { emoji: '💥', name: 'collision', keywords: ['boom', 'explode'] },
                    { emoji: '✨', name: 'sparkles', keywords: ['sparkle', 'magic', 'clean'] },
                    { emoji: '⭐', name: 'star', keywords: ['star', 'favorite'] },
                    { emoji: '🌟', name: 'glowing star', keywords: ['star', 'shine'] },
                    { emoji: '💫', name: 'dizzy', keywords: ['dizzy', 'sparkle'] },
                    { emoji: '🎯', name: 'direct hit', keywords: ['target', 'goal'] },
                    { emoji: '🎪', name: 'circus tent', keywords: ['circus', 'event'] },
                    { emoji: '🎨', name: 'artist palette', keywords: ['art', 'paint', 'design'] },
                    { emoji: '🖼️', name: 'framed picture', keywords: ['picture', 'art'] },
                    { emoji: '🎭', name: 'performing arts', keywords: ['theater', 'drama'] },
                    { emoji: '📚', name: 'books', keywords: ['books', 'read', 'learn'] },
                    { emoji: '📖', name: 'open book', keywords: ['book', 'read'] },
                    { emoji: '📝', name: 'memo', keywords: ['note', 'write'] },
                    { emoji: '📋', name: 'clipboard', keywords: ['clipboard', 'copy'] },
                    { emoji: '📊', name: 'bar chart', keywords: ['chart', 'data'] },
                    { emoji: '📈', name: 'chart increasing', keywords: ['chart', 'up', 'success'] },
                    { emoji: '📉', name: 'chart decreasing', keywords: ['chart', 'down', 'fail'] },
                    { emoji: '🗂️', name: 'card index dividers', keywords: ['organize', 'files'] },
                    { emoji: '📁', name: 'file folder', keywords: ['folder', 'files'] },
                    { emoji: '📂', name: 'open file folder', keywords: ['folder', 'open'] },
                    { emoji: '🗃️', name: 'card file box', keywords: ['files', 'storage'] },
                    { emoji: '🗄️', name: 'file cabinet', keywords: ['cabinet', 'storage'] },
                    { emoji: '🔒', name: 'locked', keywords: ['lock', 'secure'] },
                    { emoji: '🔓', name: 'unlocked', keywords: ['unlock', 'open'] },
                    { emoji: '🔐', name: 'locked with key', keywords: ['secure', 'key'] },
                    { emoji: '🔑', name: 'key', keywords: ['key', 'access'] },
                    { emoji: '🗝️', name: 'old key', keywords: ['key', 'old'] },
                    { emoji: '🔨', name: 'hammer', keywords: ['build', 'tool'] },
                    { emoji: '⚒️', name: 'hammer and pick', keywords: ['build', 'mine'] },
                    { emoji: '🛠️', name: 'hammer and wrench', keywords: ['tools', 'build', 'fix'] },
                    { emoji: '🗡️', name: 'dagger', keywords: ['knife', 'weapon'] },
                    { emoji: '⚔️', name: 'crossed swords', keywords: ['battle', 'fight'] },
                    { emoji: '🛡️', name: 'shield', keywords: ['protect', 'defense'] },
                    { emoji: '🔭', name: 'telescope', keywords: ['space', 'look'] }
                ]
            },
            'symbols': {
                name: 'Symbols',
                icon: '✅',
                emojis: [
                    { emoji: '✅', name: 'check mark button', keywords: ['check', 'done', 'yes'] },
                    { emoji: '✔️', name: 'check mark', keywords: ['check', 'done'] },
                    { emoji: '❌', name: 'cross mark', keywords: ['x', 'no', 'wrong'] },
                    { emoji: '❎', name: 'cross mark button', keywords: ['x', 'no'] },
                    { emoji: '➕', name: 'plus', keywords: ['plus', 'add'] },
                    { emoji: '➖', name: 'minus', keywords: ['minus', 'subtract'] },
                    { emoji: '✖️', name: 'multiplication', keywords: ['multiply', 'times'] },
                    { emoji: '➗', name: 'division', keywords: ['divide'] },
                    { emoji: '💯', name: 'hundred points', keywords: ['100', 'perfect'] },
                    { emoji: '🔴', name: 'red circle', keywords: ['red', 'circle'] },
                    { emoji: '🟠', name: 'orange circle', keywords: ['orange', 'circle'] },
                    { emoji: '🟡', name: 'yellow circle', keywords: ['yellow', 'circle'] },
                    { emoji: '🟢', name: 'green circle', keywords: ['green', 'circle'] },
                    { emoji: '🔵', name: 'blue circle', keywords: ['blue', 'circle'] },
                    { emoji: '🟣', name: 'purple circle', keywords: ['purple', 'circle'] },
                    { emoji: '⚫', name: 'black circle', keywords: ['black', 'circle'] },
                    { emoji: '⚪', name: 'white circle', keywords: ['white', 'circle'] },
                    { emoji: '⬛', name: 'black large square', keywords: ['black', 'square'] },
                    { emoji: '⬜', name: 'white large square', keywords: ['white', 'square'] },
                    { emoji: '🟥', name: 'red square', keywords: ['red', 'square'] },
                    { emoji: '🟧', name: 'orange square', keywords: ['orange', 'square'] },
                    { emoji: '🟨', name: 'yellow square', keywords: ['yellow', 'square'] },
                    { emoji: '🟩', name: 'green square', keywords: ['green', 'square'] },
                    { emoji: '🟦', name: 'blue square', keywords: ['blue', 'square'] },
                    { emoji: '🟪', name: 'purple square', keywords: ['purple', 'square'] },
                    { emoji: '⭐', name: 'star', keywords: ['star'] },
                    { emoji: '🌟', name: 'glowing star', keywords: ['star', 'glow'] },
                    { emoji: '💫', name: 'dizzy', keywords: ['star', 'dizzy'] },
                    { emoji: '✨', name: 'sparkles', keywords: ['sparkle', 'magic'] },
                    { emoji: '🔥', name: 'fire', keywords: ['fire', 'hot'] },
                    { emoji: '💥', name: 'collision', keywords: ['boom', 'bang'] },
                    { emoji: '💢', name: 'anger symbol', keywords: ['angry', 'mad'] },
                    { emoji: '💬', name: 'speech balloon', keywords: ['chat', 'talk'] },
                    { emoji: '💭', name: 'thought balloon', keywords: ['think', 'thought'] },
                    { emoji: '💤', name: 'zzz', keywords: ['sleep', 'tired'] },
                    { emoji: '🎵', name: 'musical note', keywords: ['music', 'note'] },
                    { emoji: '🎶', name: 'musical notes', keywords: ['music', 'notes'] },
                    { emoji: '🔔', name: 'bell', keywords: ['bell', 'alert'] },
                    { emoji: '🔕', name: 'bell with slash', keywords: ['mute', 'silent'] },
                    { emoji: '📢', name: 'loudspeaker', keywords: ['announce', 'speaker'] },
                    { emoji: '📣', name: 'megaphone', keywords: ['announce', 'shout'] },
                    { emoji: '⚠️', name: 'warning', keywords: ['warning', 'caution'] },
                    { emoji: '🚫', name: 'prohibited', keywords: ['no', 'ban'] },
                    { emoji: '⛔', name: 'no entry', keywords: ['stop', 'no'] },
                    { emoji: '🚷', name: 'no pedestrians', keywords: ['no', 'walk'] },
                    { emoji: '🚭', name: 'no smoking', keywords: ['no', 'smoke'] },
                    { emoji: '🔞', name: 'no one under eighteen', keywords: ['18', 'adult'] },
                    { emoji: '☢️', name: 'radioactive', keywords: ['radioactive', 'danger'] },
                    { emoji: '☣️', name: 'biohazard', keywords: ['biohazard', 'danger'] },
                    { emoji: '⬆️', name: 'up arrow', keywords: ['up', 'arrow'] },
                    { emoji: '↗️', name: 'up-right arrow', keywords: ['arrow', 'diagonal'] },
                    { emoji: '➡️', name: 'right arrow', keywords: ['right', 'arrow'] },
                    { emoji: '↘️', name: 'down-right arrow', keywords: ['arrow', 'diagonal'] },
                    { emoji: '⬇️', name: 'down arrow', keywords: ['down', 'arrow'] },
                    { emoji: '↙️', name: 'down-left arrow', keywords: ['arrow', 'diagonal'] },
                    { emoji: '⬅️', name: 'left arrow', keywords: ['left', 'arrow'] },
                    { emoji: '↖️', name: 'up-left arrow', keywords: ['arrow', 'diagonal'] },
                    { emoji: '↕️', name: 'up-down arrow', keywords: ['arrow', 'vertical'] },
                    { emoji: '↔️', name: 'left-right arrow', keywords: ['arrow', 'horizontal'] },
                    { emoji: '↩️', name: 'right arrow curving left', keywords: ['return', 'back'] },
                    { emoji: '↪️', name: 'left arrow curving right', keywords: ['forward'] },
                    { emoji: '⤴️', name: 'right arrow curving up', keywords: ['arrow', 'up'] },
                    { emoji: '⤵️', name: 'right arrow curving down', keywords: ['arrow', 'down'] },
                    { emoji: '🔃', name: 'clockwise vertical arrows', keywords: ['refresh', 'reload'] },
                    { emoji: '🔄', name: 'counterclockwise arrows button', keywords: ['refresh', 'reload'] },
                    { emoji: '🔙', name: 'BACK arrow', keywords: ['back'] },
                    { emoji: '🔚', name: 'END arrow', keywords: ['end'] },
                    { emoji: '🔛', name: 'ON! arrow', keywords: ['on'] },
                    { emoji: '🔜', name: 'SOON arrow', keywords: ['soon'] },
                    { emoji: '🔝', name: 'TOP arrow', keywords: ['top'] }
                ]
            },
            'flags': {
                name: 'Flags',
                icon: '🏁',
                emojis: [
                    { emoji: '🏁', name: 'chequered flag', keywords: ['finish', 'racing'] },
                    { emoji: '🚩', name: 'triangular flag', keywords: ['flag', 'mark'] },
                    { emoji: '🎌', name: 'crossed flags', keywords: ['celebrate', 'flags'] },
                    { emoji: '🏴', name: 'black flag', keywords: ['flag', 'pirate'] },
                    { emoji: '🏳️', name: 'white flag', keywords: ['surrender', 'peace'] },
                    { emoji: '🏳️‍🌈', name: 'rainbow flag', keywords: ['pride', 'lgbt'] },
                    { emoji: '🏳️‍⚧️', name: 'transgender flag', keywords: ['trans', 'pride'] },
                    { emoji: '🏴‍☠️', name: 'pirate flag', keywords: ['pirate', 'skull'] }
                ]
            }
        };
    }

    createEmojiShortcutMap() {
        const map = {};
        Object.values(this.emojis).forEach(category => {
            category.emojis.forEach(emojiData => {
                // Map :name: to emoji
                const shortcode = ':' + emojiData.name.replace(/ /g, '_') + ':';
                map[shortcode] = emojiData.emoji;
                
                // Also map common keywords
                emojiData.keywords.forEach(keyword => {
                    const keywordShortcode = ':' + keyword + ':';
                    if (!map[keywordShortcode]) {
                        map[keywordShortcode] = emojiData.emoji;
                    }
                });
            });
        });
        
        // Add common shortcuts
        map[':)'] = '🙂';
        map[':-)'] = '😊';
        map[':D'] = '😀';
        map[':-D'] = '😁';
        map[':('] = '☹️';
        map[':-('] = '😞';
        map[';)'] = '😉';
        map[';-)'] = '😉';
        map[':P'] = '😛';
        map[':-P'] = '😜';
        map[':O'] = '😮';
        map[':-O'] = '😲';
        map[':/'] = '😕';
        map[':-/'] = '😐';
        map[':|'] = '😐';
        map['<3'] = '❤️';
        map['</3'] = '💔';
        map[':*'] = '😘';
        map[':-*'] = '😘';
        map['XD'] = '😆';
        map[':\'('] = '😢';
        map['T_T'] = '😭';
        map['^_^'] = '😊';
        map['>:('] = '😠';
        map['>:-('] = '😡';
        map['O:)'] = '😇';
        map['0:)'] = '😇';
        map[':3'] = '😺';
        map['<(")'] = '🐧';
        map['(y)'] = '👍';
        map['(n)'] = '👎';
        
        return map;
    }

    loadRecentEmojis() {
        const saved = localStorage.getItem('recentEmojis');
        return saved ? JSON.parse(saved) : [];
    }

    loadFrequentEmojis() {
        const saved = localStorage.getItem('frequentEmojis');
        return saved ? JSON.parse(saved) : {};
    }

    saveRecentEmojis() {
        localStorage.setItem('recentEmojis', JSON.stringify(this.recentEmojis.slice(0, 30)));
    }

    saveFrequentEmojis() {
        localStorage.setItem('frequentEmojis', JSON.stringify(this.frequentEmojis));
    }

    addToRecent(emoji) {
        // Remove if already exists
        const index = this.recentEmojis.indexOf(emoji);
        if (index > -1) {
            this.recentEmojis.splice(index, 1);
        }
        
        // Add to front
        this.recentEmojis.unshift(emoji);
        
        // Keep only 30 most recent
        this.recentEmojis = this.recentEmojis.slice(0, 30);
        
        // Update frequency
        this.frequentEmojis[emoji] = (this.frequentEmojis[emoji] || 0) + 1;
        
        this.saveRecentEmojis();
        this.saveFrequentEmojis();
    }

    createEmojiPicker() {
        const picker = document.createElement('div');
        picker.className = 'emoji-picker';
        picker.id = 'emojiPicker';
        
        let html = '<div class="emoji-picker-header">';
        html += '<input type="text" class="emoji-search" placeholder="Search emojis..." id="emojiSearch">';
        html += '<button class="emoji-close" id="emojiCloseBtn">×</button>';
        html += '</div>';
        
        // Category tabs
        html += '<div class="emoji-categories">';
        if (this.recentEmojis.length > 0) {
            html += '<button class="emoji-category-btn active" data-category="recent" title="Recent">🕐</button>';
        }
        Object.entries(this.emojis).forEach(([key, category]) => {
            const active = this.recentEmojis.length === 0 && key === 'smileys' ? 'active' : '';
            html += `<button class="emoji-category-btn ${active}" data-category="${key}" title="${category.name}">${category.icon}</button>`;
        });
        html += '</div>';
        
        // Emoji grid
        html += '<div class="emoji-grid" id="emojiGrid">';
        html += this.renderCategory(this.recentEmojis.length > 0 ? 'recent' : 'smileys');
        html += '</div>';
        
        picker.innerHTML = html;
        return picker;
    }

    renderCategory(categoryKey) {
        let html = '';
        
        if (categoryKey === 'recent') {
            html += '<div class="emoji-category-label">Recently Used</div>';
            this.recentEmojis.forEach(emoji => {
                html += `<button class="emoji-btn" data-emoji="${emoji}" title="${emoji}">${emoji}</button>`;
            });
        } else {
            const category = this.emojis[categoryKey];
            if (category) {
                html += `<div class="emoji-category-label">${category.name}</div>`;
                category.emojis.forEach(emojiData => {
                    html += `<button class="emoji-btn" data-emoji="${emojiData.emoji}" title="${emojiData.name}">${emojiData.emoji}</button>`;
                });
            }
        }
        
        return html;
    }

    setupEmojiPicker(inputElement) {
        // Remove existing picker
        const existing = document.getElementById('emojiPicker');
        if (existing) {
            existing.remove();
        }
        
        // Create and append new picker
        const picker = this.createEmojiPicker();
        document.body.appendChild(picker);
        
        // Position picker near input
        const rect = inputElement.getBoundingClientRect();
        picker.style.top = (rect.top - picker.offsetHeight - 10) + 'px';
        picker.style.left = rect.left + 'px';
        
        // Setup event listeners
        this.setupPickerEvents(picker, inputElement);
        
        this.pickerOpen = true;
    }

    setupPickerEvents(picker, inputElement) {
        // Close button
        picker.querySelector('#emojiCloseBtn').addEventListener('click', () => {
            picker.remove();
            this.pickerOpen = false;
        });
        
        // Category buttons
        picker.querySelectorAll('.emoji-category-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                picker.querySelectorAll('.emoji-category-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const category = btn.dataset.category;
                const grid = picker.querySelector('#emojiGrid');
                grid.innerHTML = this.renderCategory(category);
                
                // Re-attach emoji button listeners
                this.attachEmojiButtonListeners(picker, inputElement);
            });
        });
        
        // Emoji buttons
        this.attachEmojiButtonListeners(picker, inputElement);
        
        // Search
        const searchInput = picker.querySelector('#emojiSearch');
        searchInput.addEventListener('input', (e) => {
            this.searchEmojis(e.target.value, picker, inputElement);
        });
        
        // Close on outside click
        setTimeout(() => {
            document.addEventListener('click', (e) => {
                if (!picker.contains(e.target) && e.target !== inputElement) {
                    picker.remove();
                    this.pickerOpen = false;
                }
            }, { once: true });
        }, 100);
    }

    attachEmojiButtonListeners(picker, inputElement) {
        picker.querySelectorAll('.emoji-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const emoji = btn.dataset.emoji;
                this.insertEmoji(emoji, inputElement);
                this.addToRecent(emoji);
            });
        });
    }

    searchEmojis(query, picker, inputElement) {
        if (!query) {
            const grid = picker.querySelector('#emojiGrid');
            grid.innerHTML = this.renderCategory('recent');
            this.attachEmojiButtonListeners(picker, inputElement);
            return;
        }
        
        query = query.toLowerCase();
        const results = [];
        
        Object.values(this.emojis).forEach(category => {
            category.emojis.forEach(emojiData => {
                if (emojiData.name.includes(query) || 
                    emojiData.keywords.some(k => k.includes(query))) {
                    results.push(emojiData);
                }
            });
        });
        
        let html = `<div class="emoji-category-label">Search Results (${results.length})</div>`;
        results.forEach(emojiData => {
            html += `<button class="emoji-btn" data-emoji="${emojiData.emoji}" title="${emojiData.name}">${emojiData.emoji}</button>`;
        });
        
        if (results.length === 0) {
            html = '<div class="emoji-no-results">No emojis found</div>';
        }
        
        const grid = picker.querySelector('#emojiGrid');
        grid.innerHTML = html;
        this.attachEmojiButtonListeners(picker, inputElement);
    }

    insertEmoji(emoji, inputElement) {
        const start = inputElement.selectionStart;
        const end = inputElement.selectionEnd;
        const text = inputElement.value;
        
        inputElement.value = text.substring(0, start) + emoji + text.substring(end);
        inputElement.selectionStart = inputElement.selectionEnd = start + emoji.length;
        inputElement.focus();
    }

    convertShortcodes(text) {
        let converted = text;
        
        // Replace :shortcode: patterns
        const regex = /:[a-z0-9_]+:/gi;
        const matches = text.match(regex);
        
        if (matches) {
            matches.forEach(match => {
                if (this.emojiMap[match.toLowerCase()]) {
                    converted = converted.replace(match, this.emojiMap[match.toLowerCase()]);
                }
            });
        }
        
        // Replace text emoticons
        Object.entries(this.emojiMap).forEach(([shortcut, emoji]) => {
            if (!shortcut.startsWith(':')) {
                converted = converted.split(shortcut).join(emoji);
            }
        });
        
        return converted;
    }

    enableAutoComplete(inputElement) {
        let currentShortcode = '';
        
        inputElement.addEventListener('input', (e) => {
            const text = inputElement.value;
            const cursorPos = inputElement.selectionStart;
            
            // Find current word
            const textBefore = text.substring(0, cursorPos);
            const match = textBefore.match(/:([a-z0-9_]*)$/i);
            
            if (match) {
                currentShortcode = match[0];
                this.showAutocompleteSuggestions(currentShortcode, inputElement);
            } else {
                this.hideAutocompleteSuggestions();
            }
        });
        
        inputElement.addEventListener('keydown', (e) => {
            if (e.key === ' ' || e.key === 'Enter') {
                // Convert shortcuts on space or enter
                const converted = this.convertShortcodes(inputElement.value);
                if (converted !== inputElement.value) {
                    inputElement.value = converted;
                }
            }
        });
    }

    showAutocompleteSuggestions(shortcode, inputElement) {
        // Implementation for autocomplete dropdown
        // This would show matching emojis as you type :shortcode:
    }

    hideAutocompleteSuggestions() {
        const existing = document.getElementById('emojiAutocomplete');
        if (existing) {
            existing.remove();
        }
    }
}

// Create global instance
window.emojiSupport = new EmojiSupport();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EmojiSupport;
}

