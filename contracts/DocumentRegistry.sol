// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract DocumentRegistry {
    struct Document {
        string hash;
        string filename;
        uint256 timestamp;
        address registeredBy;
    }

    mapping(string => Document) private documents;
    string[] private documentHashes;

    event DocumentRegistered(string hash, string filename, uint256 timestamp);

    function registerDocument(string memory hash, string memory filename) public {
        require(bytes(documents[hash].hash).length == 0, "Document already registered");
        documents[hash] = Document(hash, filename, block.timestamp, msg.sender);
        documentHashes.push(hash);
        emit DocumentRegistered(hash, filename, block.timestamp);
    }

    function verifyDocument(string memory hash) public view returns (bool) {
        return bytes(documents[hash].hash).length > 0;
    }

    function getDocument(string memory hash) public view returns (string memory, string memory, uint256) {
        Document memory doc = documents[hash];
        return (doc.hash, doc.filename, doc.timestamp);
    }

    function getTotalDocuments() public view returns (uint256) {
        return documentHashes.length;
    }
}
