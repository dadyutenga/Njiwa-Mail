package inbound

import (
	"net"
	"testing"
	"time"
)

func TestLimitListenerRefusesWhenFullAndUnblocksClose(t *testing.T) {
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	limited := limitListener{Listener: ln, sem: make(chan struct{}, 1)}
	held, err := net.Dial("tcp", ln.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	defer held.Close()
	first, err := limited.Accept()
	if err != nil {
		t.Fatal(err)
	}
	defer first.Close()

	extra, err := net.Dial("tcp", ln.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	defer extra.Close()
	done := make(chan error, 1)
	go func() {
		_, err := limited.Accept()
		done <- err
	}()
	time.Sleep(50 * time.Millisecond)
	_ = extra.Close()
	if err := ln.Close(); err != nil {
		t.Fatal(err)
	}
	select {
	case err := <-done:
		if err == nil {
			t.Fatal("accept after close should fail")
		}
	case <-time.After(2 * time.Second):
		t.Fatal("accept stayed blocked after the listener closed")
	}
}
