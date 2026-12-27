package inbound

import "testing"

func TestIMAPSpoolIDIncludesUIDValidity(t *testing.T) {
	a := imapSpoolID("imap.example.com", "INBOX", "1", "42")
	b := imapSpoolID("imap.example.com", "INBOX", "2", "42")
	if a == b {
		t.Fatal("same UID under a new UIDVALIDITY reused the spool id")
	}
	if imapUIDValidity([]string{"* OK [UIDVALIDITY 3857529045] UIDs valid", "a001 OK SELECT completed"}) != "3857529045" {
		t.Fatal("UIDVALIDITY was not read from SELECT")
	}
}
