const fs = require('fs');

// Read the corrupted FDs.jsx file
let content = fs.readFileSync('client/src/pages/FDs.jsx', 'utf8');

// The file has duplicated content after the upload modal's Cancel button
// We need to find where the duplication starts and remove it

// Find the position of the upload button section
const uploadButtonSection = `                            <button type="submit" className="btn btn-primary">
                                Upload
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
}

export default FDs;`;

// Find where this section appears
const firstOccurrence = content.indexOf(uploadButtonSection);
if (firstOccurrence !== -1) {
    // Keep everything up to and including the first occurrence
    content = content.substring(0, firstOccurrence + uploadButtonSection.length);

    // Make sure it ends with a newline
    if (!content.endsWith('\n')) {
        content += '\n';
    }

    fs.writeFileSync('client/src/pages/FDs.jsx', content, 'utf8');
    console.log('Fixed FDs.jsx - removed duplication');
} else {
    console.log('Could not find the expected pattern in FDs.jsx');
}
