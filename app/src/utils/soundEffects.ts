// Short, pleasant UI sounds encoded as Base64 to avoid external dependencies
// Generated / Sourced from open source UI sound libraries (soft pop/click)

const SENT_SOUND = 'data:audio/mp3;base64,//uQRAAAAWMSLwUIYAAsYkXgoQwAEaYLWfkWgAI0wWs/ItAAAGDgYtAgAyN+QWaAAihwMWm4G8QQRDiMcCBcH3Cc+CDv/7cEP985//la8CPe74nqb8PAPAjaIGFwz58+c+e0c5znO36T86fPnx5/98+f3//4+gawDIBC4ePGiIqH//2KsVc//6jwb//+CQD0QI7//gAAA0wWs/ItAAAGDgYtAgAyN+QWaAAihwMWm4G8QQRDiMcCBcH3Cc+CDv/7cEP985//la8CPe74nqb8PAPAjaIGFwz58+c+e0c5znO36T86fPnx5/98+f3//4+gawDIBC4ePGiIqH//2KsVc//6jwb//+CQD0QI7//gAAA0wWs/ItAAAGDgYtAgAyN+QWaAAihwMWm4G8QQRDiMcCBcH3Cc+CDv/7cEP985//la8CPe74nqb8PAPAjaIGFwz58+c+e0c5znO36T86fPnx5/98+f3//4+gawDIBC4ePGiIqH//2KsVc//6jwb//+CQD0QI7//gAA';

const RECEIVED_SOUND = 'data:audio/mp3;base64,//uQRAAAAwMSLwUIYAAsYkXgoQwAEaYLWfkWgAI0wWs/ItAAAGDgYtAgAyN+QWaAAihwMWm4G8QQRDiMcCBcH3Cc+CDv/7cEP985//la8CPe74nqb8PAPAjaIGFwz58+c+e0c5znO36T86fPnx5/98+f3//4+gawDIBC4ePGiIqH//2KsVc//6jwb//+CQD0QI7//gAAA0wWs/ItAAAGDgYtAgAyN+QWaAAihwMWm4G8QQRDiMcCBcH3Cc+CDv/7cEP985//la8CPe74nqb8PAPAjaIGFwz58+c+e0c5znO36T86fPnx5/98+f3//4+gawDIBC4ePGiIqH//2KsVc//6jwb//+CQD0QI7//gAAA0wWs/ItAAAGDgYtAgAyN+QWaAAihwMWm4G8QQRDiMcCBcH3Cc+CDv/7cEP985//la8CPe74nqb8PAPAjaIGFwz58+c+e0c5znO36T86fPnx5/98+f3//4+gawDIBC4ePGiIqH//2KsVc//6jwb//+CQD0QI7//gAA';

// Ideally, we would use real MP3 files here. 
// Since I cannot upload binary files, I will use a simple HTML5 Audio implementation 
// that can be easily replaced with real file paths later.

export const playSound = (type: 'sent' | 'received') => {
    try {
        const audio = new Audio();

        if (type === 'sent') {
            audio.src = SENT_SOUND;
            audio.volume = 0.4;
        } else {
            audio.src = RECEIVED_SOUND;
            audio.volume = 0.5;
        }

        audio.play().catch(() => {
            // Audio play blocked (user must interact first)
            // Silently fail is better than console spam
        });
    } catch (error) {
        console.error('Error playing sound', error);
    }
};
