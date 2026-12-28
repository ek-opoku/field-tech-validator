import re
import glob

# Common emojis used in the project
emojis_to_remove = [
    '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''
]

def remove_emojis(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Remove icon kwargs from st.info, st.success, etc.
    content = re.sub(r',\s*icon="[^"]+"', '', content)
    
    # Remove specific emojis from strings
    for emoji in emojis_to_remove:
        content = content.replace(emoji + " ", "")
        content = content.replace(" " + emoji, "")
        content = content.replace(emoji, "")
        
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)

if __name__ == "__main__":
    files = glob.glob('*.py') + glob.glob('pages/*.py')
    for file in files:
        if file != "capture_screenshots.py" and file != "capture_screenshots_p2.py":
            remove_emojis(file)
            print(f"Removed emojis from {file}")
