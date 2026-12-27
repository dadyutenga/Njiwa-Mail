package inbound

import (
	"os"
	"path/filepath"
	"sync"
	"testing"
)

func TestWriteSyncedConcurrentWritersKeepTheMessage(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "message.eml")
	var wg sync.WaitGroup
	errs := make(chan error, 8)
	for i := 0; i < 8; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			errs <- writeSynced(path, []byte("From: a@example.org\r\n\r\nhello\r\n"))
		}()
	}
	wg.Wait()
	close(errs)
	for err := range errs {
		if err != nil {
			t.Fatal(err)
		}
	}
	got, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	if string(got) != "From: a@example.org\r\n\r\nhello\r\n" {
		t.Fatalf("spool file: %q", got)
	}
	entries, err := os.ReadDir(dir)
	if err != nil {
		t.Fatal(err)
	}
	for _, e := range entries {
		if filepath.Ext(e.Name()) == ".tmp" {
			t.Fatalf("leftover temp file %s", e.Name())
		}
	}
}
