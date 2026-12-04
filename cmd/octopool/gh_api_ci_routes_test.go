package main

import (
	"bytes"
	"encoding/json"
	"io"
	"os"
	"strings"
	"testing"
)

func TestGHAPICIRouteGapsRelay(t *testing.T) {
	for _, test := range []struct{ path, body string }{
		{"repos/o/r/check-runs/123", `{"id":123,"status":"completed","output":{"title":"CI passed"}}`},
		{"repos/o/r/actions/runs/1/concurrency_groups", `{"total_count":1,"concurrency_groups":[{"group_name":"deploy","group_url":"https://github.com/o/r/actions","group_members":[]}]}`},
	} {
		t.Run(test.path, func(t *testing.T) {
			calls := 0
			relayTestServer(t, func(request map[string]any) any {
				calls++
				if request["method"] != "GET" || request["path"] != "/"+test.path {
					t.Errorf("request = %#v", request)
				}
				return json.RawMessage(test.body)
			})
			t.Setenv("OCTOPOOL_NO_FALLBACK", "1")
			capture := captureRewriteGH(t)
			var out bytes.Buffer
			if err := runGH(t.Context(), []string{"api", test.path}, &out, io.Discard); err != nil || calls != 1 || out.String() != test.body+"\n" {
				t.Fatalf("err=%v calls=%d out=%q", err, calls, out.String())
			}
			if _, err := os.Stat(capture); !os.IsNotExist(err) {
				t.Fatal("read delegated to native gh")
			}
			for _, invalid := range []string{strings.Replace(test.path, "/123", "/abc", 1), strings.Replace(test.path, "/1/", "/abc/", 1), test.path + "/rerequest", test.path + "?page=1"} {
				if invalid == test.path {
					continue
				}
				request, _, err := parseGHAPIArgs([]string{invalid})
				if err != nil || (relayQueryPath(request.path) && safeRelayRequest(request)) {
					t.Fatalf("invalid route accepted: %q, err=%v", invalid, err)
				}
			}
		})
	}
}
