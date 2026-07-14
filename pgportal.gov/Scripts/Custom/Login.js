$(function () {
    $("#Username").keypress(function (e) {
        var regex = new RegExp("^[a-zA-Z0-9@@._-]+$");
        var str = String.fromCharCode(!e.charCode ? e.which : e.charCode);
        if (regex.test(str)) {
            return true;
        }
        e.preventDefault();
        return false;
    });

    $("#Captcha").keypress(function (e) {
        var regex = new RegExp("^[a-zA-Z0-9]+$");
        var str = String.fromCharCode(!e.charCode ? e.which : e.charCode);
        if (regex.test(str)) {
            return true;
        }
        e.preventDefault();
        return false;
    });

    $.fn.disableFor = function (mins, secs) {
        var i = [], play = [];
        
        var selector = $("#btnOtp"), inDex = $(selector).index(), prevText = $(selector).text();
        i[inDex] = 0;
        var inSeconds = mins * 60 + secs;
        $(selector).prop("disabled", "disabled");

        play[inDex] = setInterval(function () {
            if (inSeconds > 60) {
                inSeconds = inSeconds - 1;
                var minutes = Math.floor(inSeconds / 60);
                var seconds = inSeconds % 60;
                if (minutes >= 1) {
                    if (seconds.toString().length > 1) {
                        $(selector).text(minutes + ":" + seconds + " minutes left");
                    } else {
                        $(selector).text(minutes + ":" + "0" + seconds + " minutes left");
                    }
                } else {
                    $(selector).text(seconds + " seconds left");
                }
            } else {
                if (inSeconds > 1) {
                    inSeconds = inSeconds - 1;
                    if (inSeconds.toString().length > 1) {
                        $(selector).html("<i class='fa-solid fa-clock me-2'></i> Resend OTP in " + inSeconds + "s");
                    } else {
                        $(selector).html("<i class='fa-solid fa-clock me-2'></i> Resend OTP in 0" + inSeconds + "s");
                    }
                } else {
                    $(selector).prop("disabled", "");
                    clearInterval(play[inDex]);
                    //$("#Captcha").val("");
                    $("#RefreshCaptcha").click();
                    $("#div-captcha").show();
                    $(selector).text(prevText);
                }
            }
        }, 1000);
    };

    $("#TempPassword").val("");

    $("#btnOtp").click(function () {
        $('#btnOtp').prop('disabled', true);
        const user = $("#Username").val();
        const captcha = $("#Captcha").val();
        if (user === "") {
            swal.fire("Please enter Mobile No / Email Id / Username.", "", "error");
            $('#btnOtp').prop('disabled', false);
            return false;
        }

        if (captcha === "") {
            swal.fire("Please enter security code.", "", "error");
            $('#btnOtp').prop('disabled', false);
            return false;
        }

        var token = $('input[name="__RequestVerificationToken"]').val();
        var headers = {}; // other headers omitted
        headers["__RequestVerificationToken"] = token;
        
        $.ajax({
            method: "post",
            url: window.AppUrls.otpSignIn,
            data: { user, captcha },
            dataType: "Json",
            headers: headers,
            success: function (response) {
                console.log(response);
                var res = response.split(":");
                var result = res[0];
                var message = res[1];
                if (result === "Success") {
                    $("#btnOtp").disableFor(0, 60);
                    swal.fire(message, "", "success");
                    $("#otp-input, #btnSubmit").removeClass("d-none");
                    $("#div-captcha").hide();
                }

                else {
                    swal.fire(message, "", "error");
                    $('#btnOtp').prop('disabled', false);
                }
                return true;
            }
        });
        return false;
    });

    setTimeout(function () { $('input:password').val(""); }, 100);
    $("#btnSubmit").click(function () {
        //var randomString = "@ViewBag.randomString";
        var randomString = window.AppUrls.randomString;
        var password = $("#TempPassword").val();
        if (password !== "") {
            var hashedPassword = sha256(password);
            var saltedPassword = hashedPassword + randomString;
            var doubleHashedPassword = sha512(saltedPassword);
            $("#Password").val(doubleHashedPassword);
            $("#TempPassword").val(genetateStarString(password.length));
        }
    });
});

function genetateStarString(length) {
    var str = "";
    for (var i = 0; i < 6; i++) {
        str += "*";
    }
    return str;
}