package service

import "testing"

func TestFillPlaceholdersOnce(t *testing.T) {
	got := fill("Hi {{name}}, {{ name }} {{.name}} {{ .name }} {{missing}}", map[string]string{"name": "Amina"}, false)
	if got != "Hi Amina, Amina Amina Amina {{missing}}" {
		t.Fatalf("plain fill: %q", got)
	}
	escaped := fill("<p>{{name}}</p>", map[string]string{"name": `<b>x</b>`}, true)
	if escaped != "<p>&lt;b&gt;x&lt;/b&gt;</p>" {
		t.Fatalf("html fill: %q", escaped)
	}
	stray := fill("{{oops {{name}}", map[string]string{"name": "Amina"}, false)
	if stray != "{{oops Amina" {
		t.Fatalf("stray opener: %q", stray)
	}
}

func TestPageOffsetIsCapped(t *testing.T) {
	p := Page{Limit: 50, Offset: -3}.norm()
	if p.Offset != 0 || p.Limit != 50 {
		t.Fatalf("norm: %+v", p)
	}
	p = Page{Limit: 50, Offset: 50000}.norm()
	if p.Offset != 50000 {
		t.Fatalf("offset %d", p.Offset)
	}
}
