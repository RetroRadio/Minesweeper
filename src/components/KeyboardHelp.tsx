import './KeyboardHelp.css';

const KeyboardHelp = () => {
  return (
    <div className="keyboard-help">
      <details>
        <summary>⌨️ Keyboard Shortcuts</summary>
        <div className="shortcuts-list">
          <div className="shortcut">
            <kbd>R</kbd> or <kbd>N</kbd>
            <span>New Game</span>
          </div>
          <div className="shortcut">
            <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>
            <span>Change Difficulty</span>
          </div>
          <div className="shortcut">
            <span className="note">Left Click: Reveal | Right Click: Flag | Click Number: Auto-Chord</span>
          </div>
        </div>
      </details>
    </div>
  );
};

export default KeyboardHelp;
