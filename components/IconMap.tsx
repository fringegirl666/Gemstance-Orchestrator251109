import React from 'react';
import { 
    BrainIcon, SparklesIcon, HeartIcon, ChartBarIcon, GlobeAltIcon, CodeBracketIcon, 
    PlusIcon, ArrowUpTrayIcon, ArrowDownTrayIcon, PlayIcon, PauseIcon, XMarkIcon, 
    ChevronDownIcon, InformationCircleIcon, MicrophoneIcon, SpeakerWaveIcon, 
    ClipboardIcon, RectangleStackIcon, CpuChipIcon, PlusCircleIcon, BeakerIcon, 
    PhotoIcon, ChatBubbleLeftRightIcon, UserCircleIcon, UserGroupIcon 
} from './Icons';
import { 
    GeminiLogo, ClaudeLogo, OpenAILogo, PerplexityLogo 
} from './Logos';

export const ICON_MAP: { [key: string]: React.FC<{ className?: string }> } = {
    // Icons
    BrainIcon,
    SparklesIcon,
    HeartIcon,
    ChartBarIcon,
    GlobeAltIcon,
    CodeBracketIcon,
    PlusIcon,
    ArrowUpTrayIcon,
    ArrowDownTrayIcon,
    PlayIcon,
    PauseIcon,
    XMarkIcon,
    ChevronDownIcon,
    InformationCircleIcon,
    MicrophoneIcon,
    SpeakerWaveIcon,
    ClipboardIcon,
    RectangleStackIcon,
    CpuChipIcon,
    PlusCircleIcon,
    BeakerIcon,
    PhotoIcon,
    ChatBubbleLeftRightIcon,
    UserCircleIcon,
    UserGroupIcon,

    // Logos
    GeminiLogo,
    ClaudeLogo,
    OpenAILogo,
    PerplexityLogo,
};
